// Internal (frontend) content models. API responses are normalized into these
// shapes by the mappers in ./mappers.ts so the UI never depends on a vendor format.

export type ContentType = "movie" | "series" | "anime";

export type ContentSummary = {
  id: string;
  type: ContentType;
  title: string;
  year?: number;
  /** Rating on a 0-10 scale. Only set when the data source supplies one. */
  rating?: number;
  posterUrl?: string;
  backdropUrl?: string;
  overview?: string;
  genres: string[];
  runtimeMinutes?: number;
  seasons?: number;
  episodes?: number;
  /** Anime only: whether the title is a film or an episodic series. */
  format?: "movie" | "series";
  status?: "ongoing" | "completed";
  /** True only when the data source flags the title as newly added. */
  isNew?: boolean;
};

export type Episode = {
  id: string;
  number: number;
  title?: string;
  overview?: string;
  thumbnailUrl?: string;
  runtimeMinutes?: number;
  /** ISO 8601 date string, only when the data source supplies one. */
  airDate?: string;
};

export type Season = {
  number: number;
  title?: string;
  episodes: Episode[];
};

/** Everything the details page needs. Extra fields are optional: never invented. */
export type ContentDetails = ContentSummary & {
  tagline?: string;
  /** Raw trailer URL from the data source. Validated before use (see lib/trailer.ts). */
  trailerUrl?: string;
  cast: string[];
  directors: string[];
  studio?: string;
  /** Episode guide for series and episodic anime. Empty when not supplied. */
  seasonList: Season[];
};

/** Home-page collections a provider may support. Unsupported ones are hidden. */
export type CollectionKey =
  | "featured"
  | "trending"
  | "popular-movies"
  | "popular-series"
  | "anime-popular"
  | "anime-updated"
  | "anime-ongoing"
  | "anime-movies"
  | "anime-series"
  | "recently-added";

export type DataOrigin = "mock" | "live";

export type SortKey = "recommended" | "rating" | "newest" | "title";
export type StatusFilter = "any" | "ongoing" | "completed";

/** User-facing filters for Explore, category pages and search. */
export type BrowseFilters = {
  /** Free-text title search. Empty string means no text filter. */
  q: string;
  type: ContentType | "all";
  /** Selected genres. A title must match ALL of them. */
  genres: string[];
  sort: SortKey;
  /** Minimum rating on a 0-10 scale. 0 means no minimum. */
  minRating: number;
  yearFrom?: number;
  yearTo?: number;
  status: StatusFilter;
};

/** Filters plus pagination, exactly what a provider receives. */
export type BrowseQuery = BrowseFilters & { page: number; pageSize: number };

export type BrowsePage = {
  items: ContentSummary[];
  hasMore: boolean;
};

/** How a stream is delivered. Decides which playback engine is used. */
export type StreamKind = "hls" | "dash" | "direct" | "embed";

/** Optional WebVTT subtitle file supplied next to a stream. */
export type SubtitleTrack = { label: string; language: string; url: string };

/** One playable source on one server. Validated before use (see lib/stream-url.ts). */
export type StreamSource = {
  /** Unique within one response. */
  id: string;
  /** Server display name, e.g. "Orion". */
  server: string;
  kind: StreamKind;
  url: string;
  /** Quality hint from the source, e.g. "1080p" or "Adaptive". */
  quality?: string;
  language?: string;
  subtitles: SubtitleTrack[];
  /** Short honest note about the source, e.g. "Sample stream". */
  note?: string;
};

/** What to play: a movie, or one episode of a series. */
export type PlaybackTarget = { titleId: string; season?: number; episode?: number };
