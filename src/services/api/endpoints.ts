import type { CollectionKey } from "./types.ts";

/**
 * ===================================================================
 *  API CONNECTION POINT
 * ===================================================================
 *  Fill this in with your existing (public) API endpoints. Until a base URL
 *  AND at least one collection endpoint are set, the app runs on clearly
 *  labeled MOCK data.
 *
 *  - Only PUBLIC configuration belongs here. Never put secret keys in
 *    frontend code - keep those on a backend.
 *  - Each collection path is resolved against `baseUrl`.
 *  - The response shape each endpoint returns is adapted in ./mappers.ts.
 */
type EndpointConfig = {
  baseUrl: string;
  collections: Partial<Record<CollectionKey, string>>;
  genres?: string;
  /** Filtered/paged listing + search endpoint. Leave unset if your API has none. */
  browse?: string;
  /** Single-title endpoint. Use `{id}` as the placeholder, e.g. "/titles/{id}". */
  details?: string;
  /** Related-titles endpoint, also with `{id}`. If unset, similar titles come from browse. */
  similar?: string;
  /**
   * Stream sources endpoint with `{id}`. For episodes the app appends
   * `?season=N&episode=N`. Without it, the player says no servers are configured.
   */
  streams?: string;
  /**
   * Hosts allowed for `embed` sources (iframes), e.g. ["player.example.com"].
   * Subdomains are allowed too. Embed sources from any other host are rejected.
   */
  embedHosts: string[];
};

const envBaseUrl: unknown = import.meta.env.VITE_API_BASE_URL;

export const API_ENDPOINTS: EndpointConfig = {
  baseUrl: typeof envBaseUrl === "string" ? envBaseUrl : "",
  collections: {
    // featured: "/featured",
    // trending: "/trending",
    // "popular-movies": "/movies/popular",
    // "popular-series": "/series/popular",
    // "anime-popular": "/anime/popular",
    // "recently-added": "/recent",
  },
  // genres: "/genres",
  // browse: "/browse",
  // details: "/titles/{id}",
  // similar: "/titles/{id}/similar",
  // streams: "/titles/{id}/streams",
  embedHosts: [],
};

export function isLiveApiConfigured(): boolean {
  return (
    API_ENDPOINTS.baseUrl !== "" &&
    Object.keys(API_ENDPOINTS.collections).length > 0
  );
}
