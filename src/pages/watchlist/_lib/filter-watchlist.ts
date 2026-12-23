import type { ContentType } from "@/services/api/types.ts";
import type { SavedTitle } from "@/stores/library-store.ts";

export type WatchlistTypeFilter = ContentType | "all";

export function filterWatchlist(
  items: SavedTitle[],
  type: WatchlistTypeFilter,
  query: string,
): SavedTitle[] {
  const normalizedQuery = query.trim().toLowerCase();
  return items.filter(
    (item) =>
      (type === "all" || item.type === type) &&
      (normalizedQuery === "" ||
        item.title.toLowerCase().includes(normalizedQuery)),
  );
}
