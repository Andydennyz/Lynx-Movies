import type { BrowsePage, BrowseQuery, ContentSummary } from "../api/types.ts";

/** Lowercases and strips accents so "Amélie" matches "amelie". */
export function normalizeText(value: string): string {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

function matchesQuery(item: ContentSummary, query: BrowseQuery): boolean {
  const text = normalizeText(query.q);
  if (text && !normalizeText(item.title).includes(text)) return false;
  if (query.type !== "all" && item.type !== query.type) return false;
  if (query.genres.some((g) => !item.genres.includes(g))) return false;
  if (query.minRating > 0 && (item.rating ?? 0) < query.minRating) return false;
  if (query.yearFrom !== undefined && (item.year ?? -Infinity) < query.yearFrom) return false;
  if (query.yearTo !== undefined && (item.year ?? Infinity) > query.yearTo) return false;
  if (query.status !== "any" && item.status !== query.status) return false;
  return true;
}

function compareItems(sort: BrowseQuery["sort"]) {
  return (a: ContentSummary, b: ContentSummary): number => {
    switch (sort) {
      case "rating":
        return (b.rating ?? -1) - (a.rating ?? -1);
      case "newest":
        return (b.year ?? 0) - (a.year ?? 0) || Number(b.isNew) - Number(a.isNew);
      case "title":
        return a.title.localeCompare(b.title);
      case "recommended":
        return 0;
    }
  };
}

/**
 * Applies filters, sorting and pagination to an in-memory list.
 * Used by the mock provider; a live provider delegates this to the server.
 */
export function runBrowse(items: ContentSummary[], query: BrowseQuery): BrowsePage {
  // Array.prototype.sort is stable, so "recommended" keeps the source order.
  const filtered = items.filter((item) => matchesQuery(item, query)).sort(compareItems(query.sort));
  const start = (query.page - 1) * query.pageSize;
  const end = start + query.pageSize;
  return { items: filtered.slice(start, end), hasMore: end < filtered.length };
}
