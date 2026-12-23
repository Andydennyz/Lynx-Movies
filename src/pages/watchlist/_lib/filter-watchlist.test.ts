import { describe, expect, it } from "vitest";
import type { SavedTitle } from "@/stores/library-store.ts";
import { filterWatchlist } from "./filter-watchlist.ts";

const items: SavedTitle[] = [
  {
    id: "movie-1",
    type: "movie",
    title: "Neon Meridian",
    posterUrl: undefined,
    backdropUrl: undefined,
    rating: 8.4,
    year: 2025,
    addedAt: "2026-12-20T12:00:00.000Z",
  },
  {
    id: "series-1",
    type: "series",
    title: "The Last Orbit",
    posterUrl: undefined,
    backdropUrl: undefined,
    rating: 8.9,
    year: 2024,
    addedAt: "2026-12-21T12:00:00.000Z",
  },
];

describe("filterWatchlist", () => {
  it("filters by title without case sensitivity or surrounding whitespace", () => {
    expect(filterWatchlist(items, "all", "  LAST ")).toEqual([items[1]]);
  });

  it("combines type and title filters", () => {
    expect(filterWatchlist(items, "movie", "last")).toEqual([]);
    expect(filterWatchlist(items, "movie", "neon")).toEqual([items[0]]);
  });
});
