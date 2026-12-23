import type { PlaybackTarget, StreamSource } from "../api/types.ts";

/**
 * ===================================================================
 *  SAMPLE STREAMS - PUBLIC TEST VIDEOS ONLY
 * ===================================================================
 *  The sample catalog is fictional, so every title plays the same public,
 *  openly licensed test streams (Big Buck Bunny, Tears of Steel, ...).
 *  They exist only to demonstrate each playback engine. One server is
 *  intentionally offline so the auto-fallback can be seen working.
 */
const SAMPLE_NOTE = "Public test stream";

const SAMPLE_STREAMS: Omit<StreamSource, "id">[] = [
  {
    server: "Orion",
    kind: "hls",
    url: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
    quality: "Adaptive",
    language: "English",
    subtitles: [],
    note: SAMPLE_NOTE,
  },
  {
    server: "Vega",
    kind: "dash",
    url: "https://dash.akamaized.net/akamai/bbb_30fps/bbb_30fps.mpd",
    quality: "Adaptive",
    language: "English",
    subtitles: [],
    note: SAMPLE_NOTE,
  },
  {
    server: "Lyra",
    kind: "direct",
    url: "https://download.blender.org/peach/bigbuckbunny_movies/BigBuckBunny_320x180.mp4",
    quality: "180p",
    language: "English",
    subtitles: [],
    note: SAMPLE_NOTE,
  },
  {
    server: "Echo",
    kind: "hls",
    // Reserved .invalid domain: guaranteed never to resolve.
    url: "https://offline.invalid/stream/master.m3u8",
    quality: "1080p",
    subtitles: [],
    note: "Offline on purpose to demonstrate auto-fallback",
  },
];

export function getSampleStreams(target: PlaybackTarget): StreamSource[] {
  const suffix = target.season !== undefined ? `-s${target.season}e${target.episode ?? 1}` : "";
  return SAMPLE_STREAMS.map((source, index) => ({
    ...source,
    id: `${target.titleId}${suffix}-${index + 1}`,
  }));
}
