import { describe, expect, it } from "vitest";
import { parseTrailerUrl } from "./trailer.ts";

describe("parseTrailerUrl", () => {
  it("converts YouTube links to the privacy-enhanced embed", () => {
    const expected = {
      kind: "embed",
      src: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0",
    };
    expect(parseTrailerUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toEqual(expected);
    expect(parseTrailerUrl("https://youtu.be/dQw4w9WgXcQ")).toEqual(expected);
    expect(parseTrailerUrl("https://youtube.com/embed/dQw4w9WgXcQ")).toEqual(expected);
  });

  it("rejects YouTube links with a malformed id", () => {
    expect(parseTrailerUrl("https://www.youtube.com/watch?v=<script>")).toBeNull();
  });

  it("supports Vimeo and direct video files", () => {
    expect(parseTrailerUrl("https://vimeo.com/123456789")).toEqual({
      kind: "embed",
      src: "https://player.vimeo.com/video/123456789",
    });
    expect(parseTrailerUrl("https://cdn.example.com/trailer.mp4")).toEqual({
      kind: "video",
      src: "https://cdn.example.com/trailer.mp4",
    });
  });

  it("rejects non-https, scripts, unknown hosts and empty values", () => {
    expect(parseTrailerUrl("http://youtu.be/dQw4w9WgXcQ")).toBeNull();
    expect(parseTrailerUrl("javascript:alert(1)")).toBeNull();
    expect(parseTrailerUrl("https://evil.example.com/page")).toBeNull();
    expect(parseTrailerUrl("not a url")).toBeNull();
    expect(parseTrailerUrl(undefined)).toBeNull();
  });
});
