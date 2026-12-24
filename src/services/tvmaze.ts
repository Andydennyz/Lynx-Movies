import { ApiError, fetchJson } from "./api/client.ts";

export type NextEpisode = {
  name: string;
  season: number;
  number: number;
  airDate: string;
  tvmazeUrl: string;
};

type TvmazeFetcher = (
  path: string,
  params?: Record<string, string>,
  signal?: AbortSignal,
) => Promise<unknown>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function makeFetcher(): TvmazeFetcher {
  return async (path, params, signal) => {
    const url = new URL(
      path,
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

function readTvmazeShowId(value: unknown, imdbId: string): string | null {
  if (!Array.isArray(value)) return null;
  const match = value.find((result) => {
    if (!isRecord(result) || !isRecord(result.show)) return false;
    const show = result.show;
    return (
      typeof show.id === "number" &&
      Number.isInteger(show.id) &&
      isRecord(show.externals) &&
      show.externals.imdb === imdbId
    );
  });
  return isRecord(match) &&
    isRecord(match.show) &&
    typeof match.show.id === "number"
    ? String(match.show.id)
    : null;
}

function readNextEpisode(value: unknown): NextEpisode | null {
  if (!Array.isArray(value)) return null;
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const upcoming = value
    .flatMap((episode) => {
      if (
        !isRecord(episode) ||
        typeof episode.airdate !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(episode.airdate) ||
        Number.isNaN(Date.parse(`${episode.airdate}T00:00:00Z`)) ||
        episode.airdate < today ||
        typeof episode.season !== "number" ||
        typeof episode.number !== "number"
      ) {
        return [];
      }
      return [
        {
          name: typeof episode.name === "string" ? episode.name : undefined,
          season: episode.season,
          number: episode.number,
          airdate: episode.airdate,
          url: episode.url,
        },
      ];
    })
    .sort((left, right) => {
      const byDate = left.airdate.localeCompare(right.airdate);
      if (byDate !== 0) return byDate;
      return left.season - right.season || left.number - right.number;
    })[0];

  if (!upcoming) return null;
  const name =
    upcoming.name && upcoming.name.length > 0
      ? upcoming.name
      : `Episode ${upcoming.number}`;
  let tvmazeUrl = "https://www.tvmaze.com/";
  if (typeof upcoming.url === "string") {
    try {
      const url = new URL(upcoming.url);
      if (
        url.protocol === "https:" &&
        url.hostname === "www.tvmaze.com" &&
        /^\/episodes\/\d+/.test(url.pathname)
      ) {
        tvmazeUrl = url.toString();
      }
    } catch {
      tvmazeUrl = "https://www.tvmaze.com/";
    }
  }
  return {
    name,
    season: upcoming.season,
    number: upcoming.number,
    airDate: upcoming.airdate,
    tvmazeUrl,
  };
}

export async function getNextTvmazeEpisode(
  imdbId: string,
  title: string,
  signal?: AbortSignal,
  fetcher = makeFetcher(),
): Promise<NextEpisode | null> {
  if (!/^tt\d{7,10}$/.test(imdbId)) {
    throw new ApiError("config", "The IMDb show ID is invalid.");
  }

  const matches = await fetcher(
    "/api/tvmaze/search",
    { imdb_id: imdbId, title },
    signal,
  );
  const showId = readTvmazeShowId(matches, imdbId);
  if (!showId) return null;

  const episodes = await fetcher(
    `/api/tvmaze/shows/${showId}/episodes`,
    undefined,
    signal,
  );
  return readNextEpisode(episodes);
}
