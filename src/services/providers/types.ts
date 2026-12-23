import type {
  BrowsePage,
  BrowseQuery,
  CollectionKey,
  ContentDetails,
  ContentSummary,
  DataOrigin,
  PlaybackTarget,
  StreamSource,
} from "../api/types.ts";

/** Every data source (mock or live) implements this contract. */
export type ContentProvider = {
  id: string;
  label: string;
  origin: DataOrigin;
  /** Collections this provider can serve. The UI hides everything else. */
  collections: readonly CollectionKey[];
  /** What this provider can do beyond collections. */
  capabilities: {
    /** Filtered/paged browsing and text search. */
    browse: boolean;
    /** Single-title details lookup by id. */
    details: boolean;
    /** Stream sources for playback. */
    streams: boolean;
  };
  /** Hosts allowed for embedded (iframe) players. */
  embedHosts: readonly string[];
  /** Items requested per page when browsing. */
  pageSize: number;
  getCollection: (
    key: CollectionKey,
    signal?: AbortSignal,
  ) => Promise<ContentSummary[]>;
  getGenres: (signal?: AbortSignal) => Promise<string[]>;
  /** Filtered, sorted, paginated list. Also powers search via `query.q`. */
  browse: (query: BrowseQuery, signal?: AbortSignal) => Promise<BrowsePage>;
  /** Full details for one title, or null when the id does not exist. */
  getDetails: (id: string, signal?: AbortSignal) => Promise<ContentDetails | null>;
  /** Titles related to `item`. May be empty. */
  getSimilar: (item: ContentSummary, signal?: AbortSignal) => Promise<ContentSummary[]>;
  /** Raw stream sources for a movie or episode. Sanitized by the player before use. */
  getStreams: (target: PlaybackTarget, signal?: AbortSignal) => Promise<StreamSource[]>;
};
