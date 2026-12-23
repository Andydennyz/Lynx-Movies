/**
 * Trailer URLs come from the data source, so they are untrusted. Only a small
 * allow-list of https hosts is turned into something the page will load;
 * everything else is rejected and the UI says no trailer is available.
 */
export type TrailerSource =
  | { kind: "embed"; src: string }
  | { kind: "video"; src: string };

const YOUTUBE_ID = /^[\w-]{11}$/;
const YOUTUBE_HOSTS = new Set(["youtube.com", "youtube-nocookie.com"]);
const DIRECT_VIDEO = /\.(mp4|webm)$/i;

function getYoutubeId(url: URL, host: string): string | null {
  if (host === "youtu.be") return url.pathname.split("/")[1] ?? null;
  if (!YOUTUBE_HOSTS.has(host)) return null;
  if (url.pathname === "/watch") return url.searchParams.get("v");
  const match = /^\/(?:embed|shorts|v)\/([^/]+)/.exec(url.pathname);
  return match ? match[1] : null;
}

export function parseTrailerUrl(raw: string | undefined): TrailerSource | null {
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;

  const host = url.hostname.toLowerCase().replace(/^(www|m)\./, "");

  const youtubeId = getYoutubeId(url, host);
  if (youtubeId !== null) {
    // Privacy-enhanced domain: no cookies until the viewer presses play.
    return YOUTUBE_ID.test(youtubeId)
      ? { kind: "embed", src: `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0` }
      : null;
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const match = /\/(\d{5,})/.exec(url.pathname);
    return match ? { kind: "embed", src: `https://player.vimeo.com/video/${match[1]}` } : null;
  }

  if (DIRECT_VIDEO.test(url.pathname)) return { kind: "video", src: url.toString() };
  return null;
}
