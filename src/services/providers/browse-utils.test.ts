import { describe, expect, it } from "vitest";
import type { BrowseQuery, ContentSummary } from "../api/types.ts";
import { normalizeText, runBrowse } from "./browse-utils.ts";

const item = (over: Partial<ContentSummary> & Pick<ContentSummary, "id" | "title">): ContentSummary => ({
  type: "movie",
  genres: [],
  ...over,
});

const ITEMS: ContentSummary[] = [
  item({ id: "1", title: "Amélie Night", type: "movie", genres: ["Drama", "Romance"], rating: 8, year: 2001 }),
  item({ id: "2", title: "Orbit", type: "series", genres: ["Drama"], rating: 9, year: 2024 }),
  item({ id: "3", title: "Lantern", type: "anime", genres: ["Fantasy"], rating: 7, year: 2026, status: "ongoing" }),
  item({ id: "4", title: "Unrated", type: "movie", genres: ["Drama"], year: 2010 }),
];

const BASE: BrowseQuery = {
  q: "",
  type: "all",
  genres: [],
  sort: "recommended",
  minRating: 0,
  status: "any",
  page: 1,
  pageSize: 10,
};

const ids = (q: Partial<BrowseQuery>) => runBrowse(ITEMS, { ...BASE, ...q }).items.map((i) => i.id);

describe("runBrowse", () => {
  it("matches titles ignoring case and accents", () => {
    expect(normalizeText("Amélie")).toBe("amelie");
    expect(ids({ q: "AMELIE" })).toEqual(["1"]);
  });

  it("requires ALL selected genres", () => {
    expect(ids({ genres: ["Drama", "Romance"] })).toEqual(["1"]);
    expect(ids({ genres: ["Drama"] })).toEqual(["1", "2", "4"]);
  });

  it("excludes unrated titles when a minimum rating is set", () => {
    expect(ids({ minRating: 8 })).toEqual(["1", "2"]);
  });

  it("filters by year range and status", () => {
    expect(ids({ yearFrom: 2005, yearTo: 2025 })).toEqual(["2", "4"]);
    expect(ids({ type: "anime", status: "ongoing" })).toEqual(["3"]);
  });

  it("sorts by rating with unrated last, and by newest", () => {
    expect(ids({ sort: "rating" })).toEqual(["2", "1", "3", "4"]);
    expect(ids({ sort: "newest" })).toEqual(["3", "2", "4", "1"]);
  });

  it("paginates and reports whether more pages exist", () => {
    const first = runBrowse(ITEMS, { ...BASE, pageSize: 3 });
    expect(first.items).toHaveLength(3);
    expect(first.hasMore).toBe(true);
    const second = runBrowse(ITEMS, { ...BASE, pageSize: 3, page: 2 });
    expect(second.items.map((i) => i.id)).toEqual(["4"]);
    expect(second.hasMore).toBe(false);
  });
});
