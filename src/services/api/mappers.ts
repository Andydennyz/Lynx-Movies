import { z } from "zod";
import { inferStreamKind } from "@/lib/stream-url.ts";
import type {
  BrowsePage,
  BrowseQuery,
  ContentDetails,
  ContentSummary,
  StreamSource,
} from "./types.ts";

/**
 * ===================================================================
 *  RESPONSE ADAPTER
 * ===================================================================
 *  Converts raw API responses into the app's internal `ContentSummary`.
 *
 *  The actual shape of your API responses is not known yet, so the default
 *  adapter only accepts items that already match the internal shape and
 *  silently skips anything that does not. Once your response format is known,
 *  rewrite `mapContentItem` to translate your fields (title, poster path,
 *  rating, ...) into `ContentSummary`.
 */
const contentSummarySchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  type: z.enum(["movie", "series", "anime"]),
  title: z.string().min(1),
  year: z.number().optional(),
  rating: z.number().min(0).max(10).optional(),
  posterUrl: z.string().optional(),
  backdropUrl: z.string().optional(),
  overview: z.string().optional(),
  genres: z.array(z.string()).default([]),
  runtimeMinutes: z.number().optional(),
  seasons: z.number().optional(),
  episodes: z.number().optional(),
  format: z.enum(["movie", "series"]).optional(),
  status: z.enum(["ongoing", "completed"]).optional(),
  isNew: z.boolean().optional(),
});

export function mapContentItem(raw: unknown): ContentSummary | null {
  const parsed = contentSummarySchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

function extractList(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "object" && raw !== null && "results" in raw) {
    const results = raw.results;
    if (Array.isArray(results)) return results;
  }
  return [];
}

export function mapContentList(raw: unknown): ContentSummary[] {
  return extractList(raw)
    .map(mapContentItem)
    .filter((item): item is ContentSummary => item !== null);
}

/**
 * PLACEHOLDER request mapping for the browse endpoint.
 * The query-parameter names below are NOT taken from your API - they are
 * neutral defaults. Rewrite this function to match the real API contract.
 */
export function buildBrowseParams(query: BrowseQuery): Record<string, string> {
  const params: Record<string, string> = {
    page: String(query.page),
    pageSize: String(query.pageSize),
    sort: query.sort,
  };
  if (query.q) params.q = query.q;
  if (query.type !== "all") params.type = query.type;
  if (query.genres.length > 0) params.genres = query.genres.join(",");
  if (query.minRating > 0) params.minRating = String(query.minRating);
  if (query.yearFrom !== undefined) params.yearFrom = String(query.yearFrom);
  if (query.yearTo !== undefined) params.yearTo = String(query.yearTo);
  if (query.status !== "any") params.status = query.status;
  return params;
}

/** PLACEHOLDER response mapping: accepts `{ results: [...], hasMore }` or a bare array. */
export function mapBrowsePage(raw: unknown, pageSize: number): BrowsePage {
  const items = mapContentList(raw);
  const hasMoreFlag =
    typeof raw === "object" && raw !== null && "hasMore" in raw ? raw.hasMore : undefined;
  return {
    items,
    hasMore: typeof hasMoreFlag === "boolean" ? hasMoreFlag : items.length >= pageSize,
  };
}

const episodeSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  number: z.number(),
  title: z.string().optional(),
  overview: z.string().optional(),
  thumbnailUrl: z.string().optional(),
  runtimeMinutes: z.number().optional(),
  airDate: z.string().optional(),
});

const seasonSchema = z.object({
  number: z.number(),
  title: z.string().optional(),
  episodes: z.array(episodeSchema).default([]),
});

/**
 * PLACEHOLDER details mapping: accepts the internal summary shape plus optional
 * tagline / trailerUrl / cast / directors / studio / seasonList. Rewrite once the
 * real details response format is known.
 */
export function mapContentDetails(raw: unknown): ContentDetails | null {
  const summary = mapContentItem(raw);
  if (!summary || typeof raw !== "object" || raw === null) return null;
  const extras = z
    .object({
      tagline: z.string().optional(),
      trailerUrl: z.string().optional(),
      cast: z.array(z.string()).default([]),
      directors: z.array(z.string()).default([]),
      studio: z.string().optional(),
      seasonList: z.array(seasonSchema).default([]),
    })
    .safeParse(raw);
  return {
    ...summary,
    ...(extras.success ? extras.data : { cast: [], directors: [], seasonList: [] }),
  };
}

export function mapGenreList(raw: unknown): string[] {
  return extractList(raw).flatMap((entry) => {
    if (typeof entry === "string") return [entry];
    if (typeof entry === "object" && entry !== null && "name" in entry) {
      return typeof entry.name === "string" ? [entry.name] : [];
    }
    return [];
  });
}

const subtitleSchema = z.object({
  label: z.string().min(1),
  language: z.string().default("und"),
  url: z.string().min(1),
});

const streamSourceSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String).optional(),
  server: z.string().min(1),
  kind: z.enum(["hls", "dash", "direct", "embed"]).optional(),
  url: z.string().min(1),
  quality: z.string().optional(),
  language: z.string().optional(),
  subtitles: z.array(subtitleSchema).default([]),
  note: z.string().optional(),
});

/**
 * PLACEHOLDER streams mapping: accepts `{ results: [...] }` or a bare array of
 * `{ server, url, kind?, quality?, language?, subtitles? }`. When `kind` is
 * missing it is inferred from the file extension; unknown ones are skipped.
 */
export function mapStreamSources(raw: unknown): StreamSource[] {
  return extractList(raw).flatMap((entry, index) => {
    const parsed = streamSourceSchema.safeParse(entry);
    if (!parsed.success) return [];
    const kind = parsed.data.kind ?? inferStreamKind(parsed.data.url);
    if (!kind) return [];
    return [{ ...parsed.data, kind, id: parsed.data.id ?? `source-${index + 1}` }];
  });
}
