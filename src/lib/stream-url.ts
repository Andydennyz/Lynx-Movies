import type { StreamKind, StreamSource, SubtitleTrack } from "@/services/api/types.ts";

/**
 * Stream URLs come from the data source, so they are untrusted. Only https
 * URLs are accepted, and embedded players must come from an allow-listed host.
 */
const HLS = /\.m3u8$/i;
const DASH = /\.mpd$/i;
const DIRECT = /\.(mp4|m4v|webm|mov|ogv)$/i;

function parseHttps(raw: string): URL | null {
  try {
    const url = new URL(raw);
    return url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

/** Guesses the engine from the file extension. Embeds cannot be guessed. */
export function inferStreamKind(raw: string): Exclude<StreamKind, "embed"> | null {
  const url = parseHttps(raw);
  if (!url) return null;
  if (HLS.test(url.pathname)) return "hls";
  if (DASH.test(url.pathname)) return "dash";
  if (DIRECT.test(url.pathname)) return "direct";
  return null;
}

/** True when `host` equals an allowed host or is a subdomain of one. */
export function isAllowedHost(host: string, allowed: readonly string[]): boolean {
  const normalized = host.toLowerCase();
  return allowed.some((entry) => {
    const allowedHost = entry.toLowerCase();
    return normalized === allowedHost || normalized.endsWith(`.${allowedHost}`);
  });
}

const sanitizeSubtitles = (tracks: SubtitleTrack[]): SubtitleTrack[] =>
  tracks.filter((track) => parseHttps(track.url) !== null);

/** Returns a safe copy of the source, or null when it must not be loaded. */
export function sanitizeStreamSource(
  source: StreamSource,
  embedHosts: readonly string[],
): StreamSource | null {
  const url = parseHttps(source.url);
  if (!url) return null;
  if (source.kind === "embed" && !isAllowedHost(url.hostname, embedHosts)) return null;
  return { ...source, url: url.toString(), subtitles: sanitizeSubtitles(source.subtitles) };
}

export const STREAM_KIND_LABELS: Record<StreamKind, string> = {
  hls: "HLS",
  dash: "DASH",
  direct: "Direct",
  embed: "Embed",
};
