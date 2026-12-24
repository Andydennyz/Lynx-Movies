import { ApiError, fetchJson } from "./api/client.ts";

export type WatchOption = {
  id: string;
  name: string;
  type: "sub" | "rent" | "buy" | "free" | "tve";
  format?: string;
  url: string;
};

type WatchmodeFetcher = (
  path: string,
  params: Record<string, string>,
  signal?: AbortSignal,
) => Promise<unknown>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSourceType(value: unknown): value is WatchOption["type"] {
  return (
    value === "sub" ||
    value === "rent" ||
    value === "buy" ||
    value === "free" ||
    value === "tve"
  );
}

function makeFetcher(): WatchmodeFetcher {
  return async (path, params, signal) => {
    const url = new URL(
      path,
      typeof window === "undefined"
        ? "http://localhost"
        : window.location.origin,
    );
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }
    return fetchJson(url.toString(), { signal });
  };
}

function watchmodeTitleId(
  value: unknown,
  tmdbId: string,
  mediaType: "movie" | "tv",
): string | null {
  if (!isRecord(value) || !Array.isArray(value.title_results)) return null;
  const title = value.title_results.find((result) => {
    if (!isRecord(result)) return false;
    if (String(result.tmdb_id) !== tmdbId) return false;
    if (result.tmdb_type === mediaType) return true;
    return mediaType === "movie"
      ? result.type === "movie"
      : ["tv_series", "tv_miniseries", "tv_movie", "tv_special"].includes(
          String(result.type),
        );
  });
  if (!isRecord(title)) return null;

  const id =
    typeof title.id === "number" && Number.isInteger(title.id)
      ? String(title.id)
      : typeof title.id === "string"
        ? title.id
        : "";
  return /^[1-9]\d*$/.test(id) ? id : null;
}

function safeWebUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function readSources(value: unknown): WatchOption[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((source) => {
    if (
      !isRecord(source) ||
      typeof source.name !== "string" ||
      source.name.trim().length === 0 ||
      !isSourceType(source.type)
    ) {
      return [];
    }

    const url = safeWebUrl(source.web_url);
    if (!url) return [];
    const id =
      typeof source.source_id === "number" ||
      typeof source.source_id === "string"
        ? String(source.source_id)
        : "";
    if (!id) return [];

    return [
      {
        id: `${id}-${source.type}`,
        name: source.name,
        type: source.type,
        ...(typeof source.format === "string" ? { format: source.format } : {}),
        url,
      },
    ];
  });
}

export async function getWatchOptions(
  tmdbId: string,
  mediaType: "movie" | "tv",
  signal?: AbortSignal,
  fetcher = makeFetcher(),
): Promise<WatchOption[]> {
  if (!/^[1-9]\d*$/.test(tmdbId)) {
    throw new ApiError("config", "The TMDB title ID is invalid.");
  }

  const search = await fetcher(
    "/api/watchmode/search",
    { tmdb_id: tmdbId, media_type: mediaType },
    signal,
  );
  const titleId = watchmodeTitleId(search, tmdbId, mediaType);
  if (!titleId) return [];

  const sources = await fetcher(
    "/api/watchmode/sources",
    { title_id: titleId },
    signal,
  );
  return readSources(sources);
}
