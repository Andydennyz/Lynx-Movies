import { ApiError, fetchJson } from "../api/client.ts";
import type {
  BrowsePage,
  BrowseQuery,
  CollectionKey,
  ContentDetails,
  ContentSummary,
  Episode,
  PlaybackTarget,
  Season,
  StreamSource,
} from "../api/types.ts";
import type { ContentProvider } from "./types.ts";

type TmdbMediaType = "movie" | "tv";
type TmdbFetcher = (
  path: string,
  params?: Record<string, string>,
  signal?: AbortSignal,
) => Promise<unknown>;
type TasteDiveType = "movie" | "show";
type TasteDiveFetcher = (
  title: string,
  type: TasteDiveType,
  signal?: AbortSignal,
) => Promise<unknown>;

type TmdbPage = {
  results: unknown[];
  totalPages: number;
};

const PAGE_SIZE = 20;
const IMAGE_ORIGIN = "https://image.tmdb.org/t/p";
const TMDB_COLLECTIONS: readonly CollectionKey[] = [
  "featured",
  "trending",
  "popular-movies",
  "popular-series",
  "anime-popular",
  "anime-updated",
  "anime-ongoing",
  "anime-movies",
  "anime-series",
  "recently-added",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function numberValue(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
}

function stringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function imageUrl(path: unknown, size: "w500" | "w1280"): string | undefined {
  if (typeof path !== "string" || !path.startsWith("/")) return undefined;
  return `${IMAGE_ORIGIN}/${size}${path}`;
}

function parseMediaId(
  id: string,
): { type: TmdbMediaType; tmdbId: string } | null {
  const match = /^(movie|tv)-([1-9]\d*)$/.exec(id);
  if (!match) return null;
  return { type: match[1] as TmdbMediaType, tmdbId: match[2]! };
}

function genreIds(record: Record<string, unknown>): number[] {
  const rawIds = Array.isArray(record.genre_ids)
    ? record.genre_ids
    : Array.isArray(record.genres)
      ? record.genres.flatMap((genre) =>
          isRecord(genre) && typeof genre.id === "number" ? [genre.id] : [],
        )
      : [];
  return rawIds.filter(
    (id): id is number => typeof id === "number" && Number.isInteger(id),
  );
}

function genreNames(
  record: Record<string, unknown>,
  namesById: ReadonlyMap<number, string>,
): string[] {
  if (Array.isArray(record.genres)) {
    const names = record.genres.flatMap((genre) =>
      isRecord(genre) && typeof genre.name === "string" ? [genre.name] : [],
    );
    if (names.length > 0) return names;
  }
  return genreIds(record)
    .map((id) => namesById.get(id))
    .filter((name): name is string => name !== undefined);
}

function mediaTypeOf(
  record: Record<string, unknown>,
  fallback?: TmdbMediaType,
): TmdbMediaType | null {
  if (record.media_type === "movie" || record.media_type === "tv") {
    return record.media_type;
  }
  return fallback ?? null;
}

function mapTmdbItem(
  value: unknown,
  namesById: ReadonlyMap<number, string>,
  fallbackType?: TmdbMediaType,
): ContentSummary | null {
  if (!isRecord(value)) return null;
  const id = numberValue(value.id);
  const mediaType = mediaTypeOf(value, fallbackType);
  const title = stringValue(value.title) ?? stringValue(value.name);
  if (!id || !mediaType || !title) return null;

  const ids = genreIds(value);
  const genres = genreNames(value, namesById);
  const isAnimation =
    ids.includes(16) ||
    genres.some((name) => name.toLowerCase() === "animation");
  const isAnime = isAnimation && value.original_language === "ja";
  const type = isAnime ? "anime" : mediaType === "movie" ? "movie" : "series";
  const releaseDate =
    mediaType === "movie" ? value.release_date : value.first_air_date;
  const year =
    typeof releaseDate === "string" && /^\d{4}/.test(releaseDate)
      ? Number(releaseDate.slice(0, 4))
      : undefined;
  const duration = numberValue(value.runtime);
  const tvRuntime = Array.isArray(value.episode_run_time)
    ? numberValue(value.episode_run_time[0])
    : undefined;
  const status = stringValue(value.status);

  return {
    id: `${mediaType}-${id}`,
    type,
    title,
    year,
    rating: numberValue(value.vote_average),
    posterUrl: imageUrl(value.poster_path, "w500"),
    backdropUrl: imageUrl(value.backdrop_path, "w1280"),
    overview: stringValue(value.overview),
    genres,
    runtimeMinutes: duration ?? tvRuntime,
    seasons: numberValue(value.number_of_seasons),
    episodes: numberValue(value.number_of_episodes),
    ...(type === "anime"
      ? { format: mediaType === "movie" ? "movie" : "series" }
      : {}),
    ...(mediaType === "tv" && status
      ? {
          status:
            status === "Ended" || status === "Canceled"
              ? "completed"
              : "ongoing",
        }
      : {}),
  };
}

function readPage(value: unknown): TmdbPage {
  if (!isRecord(value)) return { results: [], totalPages: 1 };
  return {
    results: Array.isArray(value.results) ? value.results : [],
    totalPages: Math.max(1, numberValue(value.total_pages) ?? 1),
  };
}

function readGenres(value: unknown): Map<number, string> {
  if (!isRecord(value) || !Array.isArray(value.genres)) return new Map();
  return new Map(
    value.genres.flatMap((genre) =>
      isRecord(genre) &&
      typeof genre.id === "number" &&
      typeof genre.name === "string"
        ? [[genre.id, genre.name] as const]
        : [],
    ),
  );
}

function sortItems(
  items: ContentSummary[],
  sort: BrowseQuery["sort"],
): ContentSummary[] {
  return [...items].sort((left, right) => {
    switch (sort) {
      case "rating":
        return (right.rating ?? -1) - (left.rating ?? -1);
      case "newest":
        return (right.year ?? 0) - (left.year ?? 0);
      case "title":
        return left.title.localeCompare(right.title);
      case "recommended":
        return 0;
    }
  });
}

function matchesFilters(item: ContentSummary, query: BrowseQuery): boolean {
  if (query.type !== "all" && item.type !== query.type) return false;
  if (query.genres.some((genre) => !item.genres.includes(genre))) return false;
  if (query.minRating > 0 && (item.rating ?? 0) < query.minRating) return false;
  if (query.yearFrom !== undefined && (item.year ?? 0) < query.yearFrom)
    return false;
  if (query.yearTo !== undefined && (item.year ?? Infinity) > query.yearTo)
    return false;
  if (query.status !== "any" && item.status !== query.status) return false;
  return true;
}

function discoverParams(
  query: BrowseQuery,
  type: TmdbMediaType,
  namesById: ReadonlyMap<number, string>,
  animeOnly = false,
): Record<string, string> {
  const sortBy =
    query.sort === "rating"
      ? "vote_average.desc"
      : query.sort === "newest"
        ? type === "movie"
          ? "primary_release_date.desc"
          : "first_air_date.desc"
        : query.sort === "title"
          ? type === "movie"
            ? "original_title.asc"
            : "original_name.asc"
          : "popularity.desc";
  const params: Record<string, string> = {
    page: String(query.page),
    include_adult: "false",
    sort_by: sortBy,
  };
  const ids = query.genres.flatMap((name) => {
    const entry = [...namesById].find(([, genreName]) => genreName === name);
    return entry ? [entry[0]] : [];
  });
  if (animeOnly && !ids.includes(16)) ids.unshift(16);
  if (ids.length > 0) params.with_genres = ids.join(",");
  if (animeOnly) params.with_original_language = "ja";
  if (query.minRating > 0) {
    params["vote_average.gte"] = String(query.minRating);
  }
  if (query.yearFrom !== undefined) {
    params[
      type === "movie" ? "primary_release_date.gte" : "first_air_date.gte"
    ] = `${query.yearFrom}-01-01`;
  }
  if (query.yearTo !== undefined) {
    params[
      type === "movie" ? "primary_release_date.lte" : "first_air_date.lte"
    ] = `${query.yearTo}-12-31`;
  }
  if (type === "tv" && query.status !== "any") {
    params.with_status = query.status === "ongoing" ? "0" : "3";
  }
  return params;
}

function buildImage(path: unknown, size: "w500" | "w1280"): string | undefined {
  return imageUrl(path, size);
}

function mapSeason(value: unknown, showId: string): Season | null {
  if (!isRecord(value) || typeof value.season_number !== "number") return null;
  const seasonNumber = value.season_number;
  const episodes: Episode[] = Array.isArray(value.episodes)
    ? value.episodes.flatMap((episode) => {
        if (!isRecord(episode) || typeof episode.episode_number !== "number") {
          return [];
        }
        return [
          {
            id:
              typeof episode.id === "number"
                ? String(episode.id)
                : `${showId}-s${seasonNumber}e${episode.episode_number}`,
            number: episode.episode_number,
            title: stringValue(episode.name),
            overview: stringValue(episode.overview),
            thumbnailUrl: buildImage(episode.still_path, "w500"),
            runtimeMinutes: numberValue(episode.runtime),
            airDate: stringValue(episode.air_date),
          },
        ];
      })
    : [];
  return {
    number: seasonNumber,
    title: stringValue(value.name),
    episodes,
  };
}

function readNames(value: unknown): string[] {
  if (!isRecord(value) || !Array.isArray(value.cast)) return [];
  return value.cast.flatMap((person) =>
    isRecord(person) && typeof person.name === "string" ? [person.name] : [],
  );
}

function readDirectors(value: unknown): string[] {
  if (!isRecord(value) || !Array.isArray(value.crew)) return [];
  return value.crew.flatMap((person) =>
    isRecord(person) &&
    person.job === "Director" &&
    typeof person.name === "string"
      ? [person.name]
      : [],
  );
}

function trailerUrl(value: unknown): string | undefined {
  if (!isRecord(value) || !Array.isArray(value.results)) return undefined;
  const videos = value.results.filter(
    (video) =>
      isRecord(video) &&
      video.site === "YouTube" &&
      video.type === "Trailer" &&
      typeof video.key === "string" &&
      /^[\w-]{11}$/.test(video.key),
  );
  const video =
    videos.find(
      (candidate) => isRecord(candidate) && candidate.official === true,
    ) ?? videos[0];
  return isRecord(video) && typeof video.key === "string"
    ? `https://www.youtube.com/watch?v=${video.key}`
    : undefined;
}

function readStudio(value: unknown): string | undefined {
  if (!isRecord(value) || !Array.isArray(value.production_companies)) {
    return undefined;
  }
  const first = value.production_companies.find(
    (company) => isRecord(company) && typeof company.name === "string",
  );
  return isRecord(first) ? stringValue(first.name) : undefined;
}

function readCreators(value: unknown): string[] {
  if (!isRecord(value) || !Array.isArray(value.created_by)) return [];
  return value.created_by.flatMap((creator) =>
    isRecord(creator) && typeof creator.name === "string" ? [creator.name] : [],
  );
}

function parseMediaPath(path: string): {
  type: TmdbMediaType;
  tmdbId: string;
} {
  const mediaId = parseMediaId(path);
  if (!mediaId) throw new ApiError("config", "The TMDB title ID is invalid.");
  return mediaId;
}

function makeProviderFetcher(): TmdbFetcher {
  return async (path, params, signal) => {
    const url = new URL(
      `/api/tmdb/${path}`,
      typeof window === "undefined"
        ? "http://localhost"
        : window.location.origin,
    );
    for (const [key, value] of Object.entries(params ?? {})) {
      url.searchParams.set(key, value);
    }
    return fetchJson(url.toString(), { signal });
  };
}

function makeTasteDiveFetcher(): TasteDiveFetcher {
  return async (title, type, signal) => {
    const url = new URL(
      "/api/tastedive",
      typeof window === "undefined"
        ? "http://localhost"
        : window.location.origin,
    );
    url.searchParams.set("title", title);
    url.searchParams.set("type", type);
    return fetchJson(url.toString(), { signal });
  };
}

function readTasteDiveNames(value: unknown): string[] {
  if (!isRecord(value) || !isRecord(value.Similar)) return [];
  const results = value.Similar.Results;
  if (!Array.isArray(results)) return [];
  return [
    ...new Set(
      results.flatMap((result) =>
        isRecord(result) && typeof result.Name === "string"
          ? [result.Name.trim()]
          : [],
      ),
    ),
  ]
    .filter((name) => name.length > 0)
    .slice(0, 10);
}

/** Real TMDB metadata provider. Playback sources are intentionally not fabricated. */
export function createTmdbProvider(
  fetcher: TmdbFetcher = makeProviderFetcher(),
  tasteDiveFetcher: TasteDiveFetcher = makeTasteDiveFetcher(),
): ContentProvider {
  let genreMapPromise: Promise<Map<number, string>> | undefined;

  const getGenreMap = () => {
    if (!genreMapPromise) {
      genreMapPromise = Promise.all([
        fetcher("genre/movie/list"),
        fetcher("genre/tv/list"),
      ])
        .then(([movies, shows]) => {
          const map = readGenres(movies);
          for (const [id, name] of readGenres(shows)) map.set(id, name);
          return map;
        })
        .catch((error: unknown) => {
          genreMapPromise = undefined;
          throw error;
        });
    }
    return genreMapPromise;
  };

  const mapItems = (
    page: TmdbPage,
    namesById: ReadonlyMap<number, string>,
    fallbackType?: TmdbMediaType,
  ) =>
    page.results
      .map((item) => mapTmdbItem(item, namesById, fallbackType))
      .filter((item): item is ContentSummary => item !== null);

  const fetchCollectionPages = async (
    requests: Array<{
      path: string;
      params?: Record<string, string>;
      type?: TmdbMediaType;
    }>,
    signal?: AbortSignal,
  ) => {
    const [namesById, responses] = await Promise.all([
      getGenreMap(),
      Promise.all(
        requests.map(({ path, params }) => fetcher(path, params, signal)),
      ),
    ]);
    return responses.flatMap((response, index) =>
      mapItems(readPage(response), namesById, requests[index]?.type),
    );
  };

  return {
    id: "tmdb",
    label: "TMDB",
    collections: TMDB_COLLECTIONS,
    capabilities: { browse: true, details: true, streams: false },
    embedHosts: [],
    pageSize: PAGE_SIZE,
    async getCollection(key, signal) {
      const page = "1";
      switch (key) {
        case "featured":
        case "trending":
          return fetchCollectionPages(
            [{ path: "trending/all/week", params: { page } }],
            signal,
          );
        case "popular-movies":
          return fetchCollectionPages(
            [{ path: "movie/popular", params: { page }, type: "movie" }],
            signal,
          );
        case "popular-series":
          return fetchCollectionPages(
            [{ path: "tv/popular", params: { page }, type: "tv" }],
            signal,
          );
        case "recently-added":
          return sortItems(
            await fetchCollectionPages(
              [
                { path: "movie/now_playing", params: { page }, type: "movie" },
                { path: "tv/on_the_air", params: { page }, type: "tv" },
              ],
              signal,
            ),
            "newest",
          );
        case "anime-popular":
          return fetchCollectionPages(
            [
              {
                path: "discover/tv",
                params: {
                  page,
                  include_adult: "false",
                  with_genres: "16",
                  with_original_language: "ja",
                  sort_by: "popularity.desc",
                },
                type: "tv",
              },
              {
                path: "discover/movie",
                params: {
                  page,
                  include_adult: "false",
                  with_genres: "16",
                  with_original_language: "ja",
                  sort_by: "popularity.desc",
                },
                type: "movie",
              },
            ],
            signal,
          );
        case "anime-updated":
        case "anime-ongoing":
        case "anime-series":
          return fetchCollectionPages(
            [
              {
                path: "discover/tv",
                params: {
                  page,
                  include_adult: "false",
                  with_genres: "16",
                  with_original_language: "ja",
                  sort_by:
                    key === "anime-updated"
                      ? "first_air_date.desc"
                      : "popularity.desc",
                  ...(key === "anime-ongoing" ? { with_status: "0" } : {}),
                },
                type: "tv",
              },
            ],
            signal,
          );
        case "anime-movies":
          return fetchCollectionPages(
            [
              {
                path: "discover/movie",
                params: {
                  page,
                  include_adult: "false",
                  with_genres: "16",
                  with_original_language: "ja",
                  sort_by: "popularity.desc",
                },
                type: "movie",
              },
            ],
            signal,
          );
      }
    },
    async getGenres() {
      return [...new Set((await getGenreMap()).values())].sort((a, b) =>
        a.localeCompare(b),
      );
    },
    async browse(query, signal): Promise<BrowsePage> {
      const namesById = await getGenreMap();
      const pages: Array<{
        page: TmdbPage;
        fallbackType?: TmdbMediaType;
      }> =
        query.q.trim().length > 0
          ? [
              {
                page: readPage(
                  await fetcher(
                    "search/multi",
                    {
                      query: query.q.trim(),
                      include_adult: "false",
                      page: String(query.page),
                    },
                    signal,
                  ),
                ),
              },
            ]
          : await Promise.all(
              (query.type === "movie"
                ? (["movie"] as const)
                : query.type === "series"
                  ? (["tv"] as const)
                  : (["movie", "tv"] as const)
              ).map(async (type) => ({
                page: readPage(
                  await fetcher(
                    `discover/${type}`,
                    discoverParams(
                      query,
                      type,
                      namesById,
                      query.type === "anime",
                    ),
                    signal,
                  ),
                ),
                fallbackType: type,
              })),
            );
      const items = sortItems(
        pages
          .flatMap(({ page, fallbackType }) =>
            mapItems(page, namesById, fallbackType),
          )
          .filter((item) => matchesFilters(item, query)),
        query.sort,
      );
      return {
        items,
        hasMore: pages.some(({ page }) => query.page < page.totalPages),
      };
    },
    async getDetails(id, signal): Promise<ContentDetails | null> {
      const mediaId = parseMediaId(id);
      if (!mediaId) return null;
      const basePath = `${mediaId.type}/${mediaId.tmdbId}`;
      const [details, credits, videos, externalIds] = await Promise.all([
        fetcher(basePath, undefined, signal),
        fetcher(`${basePath}/credits`, undefined, signal),
        fetcher(`${basePath}/videos`, undefined, signal),
        mediaId.type === "tv"
          ? fetcher(`${basePath}/external_ids`, undefined, signal)
          : Promise.resolve(undefined),
      ]);
      const summary = mapTmdbItem(details, new Map(), mediaId.type);
      if (!summary || !isRecord(details)) return null;
      const seasons: Season[] =
        mediaId.type === "tv" && Array.isArray(details.seasons)
          ? (
              await Promise.all(
                details.seasons
                  .filter(
                    (season) =>
                      isRecord(season) &&
                      typeof season.season_number === "number" &&
                      season.season_number > 0 &&
                      (numberValue(season.episode_count) ?? 0) > 0,
                  )
                  .map((season) =>
                    fetcher(
                      `${basePath}/season/${(season as Record<string, unknown>).season_number}`,
                      undefined,
                      signal,
                    ),
                  ),
              )
            )
              .map((season) => mapSeason(season, id))
              .filter((season): season is Season => season !== null)
          : [];
      const creators = readCreators(details);
      const directors =
        mediaId.type === "tv" && creators.length > 0
          ? creators
          : readDirectors(credits);
      const cast = readNames(credits);
      return {
        ...summary,
        ...(isRecord(externalIds) &&
        typeof externalIds.imdb_id === "string" &&
        /^tt\d{7,10}$/.test(externalIds.imdb_id)
          ? { imdbId: externalIds.imdb_id }
          : {}),
        tagline: stringValue(details.tagline),
        trailerUrl: trailerUrl(videos),
        cast,
        directors,
        studio: readStudio(details),
        seasonList: seasons,
      };
    },
    async getSimilar(item, page, signal) {
      const mediaId = parseMediaId(item.id);
      if (!mediaId) return { items: [], hasMore: false };

      const selectRelated = (items: ContentSummary[]) => {
        const seen = new Set([item.id]);
        return items.filter((similar) => {
          if (similar.type !== item.type || seen.has(similar.id)) {
            return false;
          }
          seen.add(similar.id);
          return true;
        });
      };
      const getTmdbSimilar = async (tmdbPage: number) => {
        const [namesById, results] = await Promise.all([
          getGenreMap(),
          fetcher(
            `${mediaId.type}/${mediaId.tmdbId}/similar`,
            { page: String(tmdbPage) },
            signal,
          ),
        ]);
        const pageResult = readPage(results);
        const nextPage =
          tmdbPage < pageResult.totalPages ? tmdbPage + 1 : undefined;
        return {
          items: selectRelated(mapItems(pageResult, namesById, mediaId.type)),
          hasMore: nextPage !== undefined,
          ...(nextPage !== undefined ? { nextPage } : {}),
        };
      };

      if (page > 0) return getTmdbSimilar(page);

      let recommendations: unknown;
      try {
        recommendations = await tasteDiveFetcher(
          item.title,
          item.type === "series" ||
            (item.type === "anime" && item.format === "series")
            ? "show"
            : "movie",
          signal,
        );
      } catch (error) {
        if (signal?.aborted) throw error;
        return getTmdbSimilar(1);
      }

      const names = readTasteDiveNames(recommendations);
      if (names.length === 0) return getTmdbSimilar(1);

      const namesById = await getGenreMap();
      const searches = await Promise.all(
        names.map((name) =>
          fetcher(
            "search/multi",
            { query: name, include_adult: "false", page: "1" },
            signal,
          ),
        ),
      );
      const similar = selectRelated(
        searches.flatMap((search) => mapItems(readPage(search), namesById)),
      );
      return similar.length > 0
        ? { items: similar, hasMore: true, nextPage: 1 }
        : getTmdbSimilar(1);
    },
    async getStreams(_target: PlaybackTarget): Promise<StreamSource[]> {
      return [];
    },
  };
}

export { mapTmdbItem };
