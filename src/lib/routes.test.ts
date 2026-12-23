import { describe, expect, it } from "vitest";
import { parseResumePosition, watchPath } from "./routes.ts";

describe("watchPath", () => {
  it("adds a resume position after episode parameters", () => {
    expect(watchPath("mock title", 2, 4, 88.7)).toBe(
      "/watch/mock%20title?s=2&e=4&t=88",
    );
  });

  it("supports resume positions without episode parameters", () => {
    expect(watchPath("movie/1", undefined, undefined, 40)).toBe(
      "/watch/movie%2F1?t=40",
    );
  });

  it("does not add invalid resume positions", () => {
    expect(watchPath("movie-1", undefined, undefined, 0)).toBe(
      "/watch/movie-1",
    );
    expect(parseResumePosition(null)).toBeUndefined();
    expect(parseResumePosition("-4")).toBeUndefined();
    expect(parseResumePosition("Infinity")).toBeUndefined();
    expect(parseResumePosition("12.5")).toBe(12.5);
  });
});
