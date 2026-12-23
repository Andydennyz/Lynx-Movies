import { ApiError, buildUrl, fetchJson } from "../api/client.ts";
import { API_ENDPOINTS } from "../api/endpoints.ts";
import {
  buildBrowseParams,
  mapBrowsePage,
  mapContentDetails,
  mapContentList,
  mapGenreList,
  mapStreamSources,
} from "../api/mappers.ts";
import type { CollectionKey } from "../api/types.ts";
import type { ContentProvider } from "./types.ts";

const LIVE_PAGE_SIZE = 24;
const SIMILAR_LIMIT = 12;

/** Fills the `{id}` placeholder of an endpoint template with an encoded id. */
const withId = (template: string, id: string) => template.replace("{id}", encodeURIComponent(id));

/** Provider backed by the endpoints configured in api/endpoints.ts. */
export function createLiveProvider(): ContentProvider {
  const collections = Object.keys(API_ENDPOINTS.collections) as CollectionKey[];
  const browsePath = API_ENDPOINTS.browse;
  const detailsPath = API_ENDPOINTS.details;

  const browseWithParams = (query: Parameters<ContentProvider["browse"]>[0]) => {
    if (!browsePath) {
      throw new ApiError("config", "Browsing and search are not configured for this API.");
    }
    const url = new URL(buildUrl(browsePath));
    for (const [key, value] of Object.entries(buildBrowseParams(query))) {
      url.searchParams.set(key, value);
    }
    return url.toString();
  };

  return {
    id: "live",
    label: "Live API",
    origin: "live",
    collections,
    capabilities: {
      browse: Boolean(browsePath),
      details: Boolean(detailsPath),
      streams: Boolean(API_ENDPOINTS.streams),
    },
    embedHosts: API_ENDPOINTS.embedHosts,
    pageSize: LIVE_PAGE_SIZE,
    async getCollection(key, signal) {
      const path = API_ENDPOINTS.collections[key];
      if (!path) {
        throw new ApiError("config", "This section is not configured.");
      }
      return mapContentList(await fetchJson(buildUrl(path), { signal }));
    },
    async getGenres(signal) {
      const path = API_ENDPOINTS.genres;
      if (!path) return [];
      return mapGenreList(await fetchJson(buildUrl(path), { signal }));
    },
    async browse(query, signal) {
      const url = browseWithParams(query);
      return mapBrowsePage(await fetchJson(url, { signal }), query.pageSize);
    },
    async getDetails(id, signal) {
      if (!detailsPath) {
        throw new ApiError("config", "Title details are not configured for this API.");
      }
      const raw = await fetchJson(buildUrl(withId(detailsPath, id)), { signal });
      return mapContentDetails(raw);
    },
    async getSimilar(item, signal) {
      const similarPath = API_ENDPOINTS.similar;
      if (similarPath) {
        const raw = await fetchJson(buildUrl(withId(similarPath, item.id)), { signal });
        return mapContentList(raw).filter((other) => other.id !== item.id);
      }
      // No dedicated endpoint: ask browse for the same type and first genre instead.
      if (!browsePath || item.genres.length === 0) return [];
      const url = browseWithParams({
        q: "",
        type: item.type,
        genres: item.genres.slice(0, 1),
        sort: "rating",
        minRating: 0,
        status: "any",
        page: 1,
        pageSize: SIMILAR_LIMIT + 1,
      });
      const page = mapBrowsePage(await fetchJson(url, { signal }), SIMILAR_LIMIT + 1);
      return page.items.filter((other) => other.id !== item.id).slice(0, SIMILAR_LIMIT);
    },
    async getStreams(target, signal) {
      const streamsPath = API_ENDPOINTS.streams;
      if (!streamsPath) {
        throw new ApiError("config", "No stream servers are configured for this API.");
      }
      const url = new URL(buildUrl(withId(streamsPath, target.titleId)));
      if (target.season !== undefined) url.searchParams.set("season", String(target.season));
      if (target.episode !== undefined) url.searchParams.set("episode", String(target.episode));
      return mapStreamSources(await fetchJson(url.toString(), { signal }));
    },
  };
}
