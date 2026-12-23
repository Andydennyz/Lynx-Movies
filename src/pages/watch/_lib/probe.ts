import type { StreamSource } from "@/services/api/types.ts";

export type ProbeResult =
  | { status: "reachable"; message: string }
  | { status: "failed"; message: string }
  | { status: "skipped"; message: string };

const PROBE_TIMEOUT_MS = 12_000;

export function isManifestProbeable(
  source: StreamSource,
): source is StreamSource & { kind: "hls" | "dash" } {
  return source.kind === "hls" || source.kind === "dash";
}

export function isExpectedManifest(
  kind: "hls" | "dash",
  body: string,
): boolean {
  const content = body.replace(/^\uFEFF/, "").trimStart();
  return kind === "hls"
    ? content.startsWith("#EXTM3U")
    : /<(?:[\w.-]+:)?MPD(?:\s|>)/i.test(content);
}

/** Manifest checks use the same browser CORS rules as playback engines. */
export async function probeStream(source: StreamSource): Promise<ProbeResult> {
  if (!isManifestProbeable(source)) {
    return {
      status: "skipped",
      message:
        source.kind === "direct"
          ? "Direct video is checked by an actual playback attempt."
          : "Embedded players cannot report reachability before playback.",
    };
  }

  try {
    const response = await fetch(source.url, {
      mode: "cors",
      credentials: "omit",
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
    });
    if (!response.ok) {
      return {
        status: "failed",
        message: `The server responded with HTTP ${response.status}.`,
      };
    }

    const body = await response.text();
    if (!isExpectedManifest(source.kind, body)) {
      return {
        status: "failed",
        message: `The response is not a valid ${source.kind.toUpperCase()} manifest.`,
      };
    }

    return {
      status: "reachable",
      message: "Manifest is reachable with browser CORS enabled.",
    };
  } catch {
    return {
      status: "failed",
      message: "Could not fetch the manifest (network, CORS, or timeout).",
    };
  }
}
