import { describe, expect, it } from "vitest";
import type { StreamSource } from "@/services/api/types.ts";
import { isExpectedManifest, isManifestProbeable } from "./probe.ts";

const source = (kind: StreamSource["kind"]): StreamSource => ({
  id: kind,
  server: "Test",
  kind,
  url: "https://example.com/stream",
  subtitles: [],
});

describe("stream reachability checks", () => {
  it("only probes HLS and DASH manifests", () => {
    expect(isManifestProbeable(source("hls"))).toBe(true);
    expect(isManifestProbeable(source("dash"))).toBe(true);
    expect(isManifestProbeable(source("direct"))).toBe(false);
    expect(isManifestProbeable(source("embed"))).toBe(false);
  });

  it("validates HLS and DASH manifest bodies", () => {
    expect(isExpectedManifest("hls", "\uFEFF #EXTM3U\n#EXT-X-VERSION:3")).toBe(
      true,
    );
    expect(
      isExpectedManifest("dash", '<?xml version="1.0"?><MPD type="static">'),
    ).toBe(true);
    expect(isExpectedManifest("hls", "<html>error</html>")).toBe(false);
    expect(isExpectedManifest("dash", "<html>error</html>")).toBe(false);
  });
});
