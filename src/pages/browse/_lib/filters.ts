import type { BrowseFilters, ContentType, SortKey, StatusFilter } from "@/services/api/types.ts";

export const DEFAULT_FILTERS: BrowseFilters = {
  q: "",
  type: "all",
  genres: [],
  sort: "recommended",
  minRating: 0,
  status: "any",
};

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "rating", label: "Highest rated" },
  { value: "newest", label: "Newest first" },
  { value: "title", label: "Title A-Z" },
];

export const RATING_OPTIONS = [0, 6, 7, 8, 9] as const;

export const TYPE_OPTIONS: { value: ContentType | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "movie", label: "Movies" },
  { value: "series", label: "Series" },
  { value: "anime", label: "Anime" },
];

const SORT_KEYS = SORT_OPTIONS.map((o) => o.value);
const TYPE_KEYS = TYPE_OPTIONS.map((o) => o.value);
const STATUS_KEYS: StatusFilter[] = ["any", "ongoing", "completed"];

function parseYear(value: string | null): number | undefined {
  if (!value) return undefined;
  const year = Number(value);
  return Number.isInteger(year) && year >= 1888 && year <= 2200 ? year : undefined;
}

function pick<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return allowed.find((candidate) => candidate === value) ?? fallback;
}

/** Reads filters from the URL. Unknown or invalid values fall back to defaults. */
export function parseFilters(params: URLSearchParams, lockedType?: ContentType): BrowseFilters {
  const rating = Number(params.get("rating"));
  const genres = (params.get("genres") ?? "")
    .split(",")
    .map((g) => g.trim())
    .filter(Boolean);

  return {
    q: params.get("q")?.trim() ?? "",
    type: lockedType ?? pick(params.get("type"), TYPE_KEYS, "all"),
    genres: [...new Set(genres)],
    sort: pick(params.get("sort"), SORT_KEYS, "recommended"),
    minRating: rating >= 0 && rating <= 10 ? rating : 0,
    yearFrom: parseYear(params.get("from")),
    yearTo: parseYear(params.get("to")),
    status: pick(params.get("status"), STATUS_KEYS, "any"),
  };
}

/** Writes only non-default filters so shared URLs stay short and readable. */
export function serializeFilters(filters: BrowseFilters, lockedType?: ContentType): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (!lockedType && filters.type !== "all") params.set("type", filters.type);
  if (filters.genres.length > 0) params.set("genres", filters.genres.join(","));
  if (filters.sort !== "recommended") params.set("sort", filters.sort);
  if (filters.minRating > 0) params.set("rating", String(filters.minRating));
  if (filters.yearFrom !== undefined) params.set("from", String(filters.yearFrom));
  if (filters.yearTo !== undefined) params.set("to", String(filters.yearTo));
  if (filters.status !== "any") params.set("status", filters.status);
  return params;
}

/** Number of filters beyond text, type and sort (shown on the Filters button). */
export function countAdvancedFilters(filters: BrowseFilters): number {
  return (
    filters.genres.length +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.yearFrom !== undefined || filters.yearTo !== undefined ? 1 : 0) +
    (filters.status !== "any" ? 1 : 0)
  );
}

/** True when the year range is entered backwards. */
export function isYearRangeInvalid(filters: BrowseFilters): boolean {
  return (
    filters.yearFrom !== undefined &&
    filters.yearTo !== undefined &&
    filters.yearFrom > filters.yearTo
  );
}
