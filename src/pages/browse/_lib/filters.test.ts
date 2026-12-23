import { describe, expect, it } from "vitest";
import {
  countAdvancedFilters,
  DEFAULT_FILTERS,
  isYearRangeInvalid,
  parseFilters,
  serializeFilters,
} from "./filters.ts";

describe("parseFilters", () => {
  it("returns defaults for an empty URL", () => {
    expect(parseFilters(new URLSearchParams())).toEqual({
      ...DEFAULT_FILTERS,
      yearFrom: undefined,
      yearTo: undefined,
    });
  });

  it("ignores invalid values instead of trusting the URL", () => {
    const params = new URLSearchParams("type=bogus&sort=nope&rating=99&from=abc&status=weird");
    const filters = parseFilters(params);
    expect(filters.type).toBe("all");
    expect(filters.sort).toBe("recommended");
    expect(filters.minRating).toBe(0);
    expect(filters.yearFrom).toBeUndefined();
    expect(filters.status).toBe("any");
  });

  it("dedupes genres and forces the locked type", () => {
    const filters = parseFilters(new URLSearchParams("genres=Drama,Drama,Horror&type=movie"), "anime");
    expect(filters.genres).toEqual(["Drama", "Horror"]);
    expect(filters.type).toBe("anime");
  });
});

describe("serializeFilters", () => {
  it("round-trips non-default filters", () => {
    const original = {
      ...DEFAULT_FILTERS,
      q: "neon",
      type: "series" as const,
      genres: ["Drama"],
      sort: "rating" as const,
      minRating: 7,
      yearFrom: 2000,
      yearTo: 2020,
      status: "ongoing" as const,
    };
    expect(parseFilters(serializeFilters(original))).toEqual(original);
  });

  it("omits defaults and the locked type", () => {
    expect(serializeFilters(DEFAULT_FILTERS).toString()).toBe("");
    expect(serializeFilters({ ...DEFAULT_FILTERS, type: "movie" }, "movie").toString()).toBe("");
  });
});

describe("filter helpers", () => {
  it("counts only advanced filters", () => {
    expect(countAdvancedFilters(DEFAULT_FILTERS)).toBe(0);
    expect(
      countAdvancedFilters({ ...DEFAULT_FILTERS, genres: ["A", "B"], minRating: 8, yearFrom: 2000 }),
    ).toBe(4);
  });

  it("detects a backwards year range", () => {
    expect(isYearRangeInvalid({ ...DEFAULT_FILTERS, yearFrom: 2020, yearTo: 2010 })).toBe(true);
    expect(isYearRangeInvalid({ ...DEFAULT_FILTERS, yearFrom: 2010 })).toBe(false);
  });
});
