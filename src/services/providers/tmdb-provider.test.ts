import { describe, expect, it, vi } from "vitest";
import { createTmdbProvider, mapTmdbItem } from "./tmdb-provider.ts";

const genreMap = new Map([
  [16, "Animation"],
  [18, "Drama"],
]);

describe("TMDB mapping", () => {
  it("maps real media metadata and identifies Japanese animation", () => {
    expect(
      mapTmdbItem(
        {
          id: 101,
          media_type: "tv",
          name: "A Real Series",
          first_air_date: "2022-04-01",
          original_language: "ja",
          genre_ids: [16, 18],
          poster_path: "/poster.jpg",
          vote_average: 8.4,
        },
        genreMap,
      ),
    ).toEqual(
      expect.objectContaining({
        id: "tv-101",
        type: "anime",
        format: "series",
        title: "A Real Series",
        year: 2022,
        genres: ["Animation", "Drama"],
        posterUrl: "https://image.tmdb.org/t/p/w500/poster.jpg",
        rating: 8.4,
      }),
    );
  });

  it("does not map people or malformed records into titles", () => {
    expect(
      mapTmdbItem({ id: 5, media_type: "person", name: "A Person" }, genreMap),
    ).toBeNull();
    expect(
      mapTmdbItem({ id: "not-numeric", title: "Bad ID" }, genreMap, "movie"),
    ).toBeNull();
  });
});

describe("TMDB provider", () => {
  it("loads real movie collections and maps genre names", async () => {
    const fetcher = vi.fn(async (path: string) => {
      if (path.startsWith("genre/"))
        return { genres: [{ id: 18, name: "Drama" }] };
      if (path === "movie/popular") {
        return {
          page: 1,
          total_pages: 4,
          results: [
            {
              id: 7,
              title: "A Real Movie",
              release_date: "2024-06-01",
              genre_ids: [18],
              vote_average: 7.5,
            },
          ],
        };
      }
      throw new Error(`Unexpected TMDB path: ${path}`);
    });
    const provider = createTmdbProvider(fetcher);

    const movies = await provider.getCollection("popular-movies");

    expect(movies).toEqual([
      expect.objectContaining({
        id: "movie-7",
        title: "A Real Movie",
        type: "movie",
        year: 2024,
        genres: ["Drama"],
      }),
    ]);
    expect(fetcher).toHaveBeenCalledWith(
      "movie/popular",
      { page: "1" },
      undefined,
    );
  });

  it.each([
    { type: "movie" as const, expected: ["movie-10"] },
    { type: "series" as const, expected: ["tv-20"] },
    { type: "anime" as const, expected: ["movie-40", "tv-30"] },
  ])(
    "maps browse results for the $type catalog",
    async ({ type, expected }) => {
      const fetcher = vi.fn(async (path: string) => {
        if (path.startsWith("genre/")) {
          return { genres: [{ id: 16, name: "Animation" }] };
        }
        if (path === "discover/movie") {
          return {
            total_pages: 1,
            results: [
              {
                id: 10,
                title: "A Movie",
                genre_ids: [16],
                original_language: "en",
              },
              {
                id: 40,
                title: "An Anime Film",
                genre_ids: [16],
                original_language: "ja",
              },
            ],
          };
        }
        if (path === "discover/tv") {
          return {
            total_pages: 1,
            results: [
              {
                id: 20,
                name: "A Series",
                genre_ids: [18],
                original_language: "en",
              },
              {
                id: 30,
                name: "An Anime Series",
                genre_ids: [16],
                original_language: "ja",
              },
            ],
          };
        }
        throw new Error(`Unexpected TMDB path: ${path}`);
      });
      const provider = createTmdbProvider(fetcher);

      const result = await provider.browse({
        q: "",
        type,
        genres: [],
        sort: "recommended",
        minRating: 0,
        status: "any",
        page: 1,
        pageSize: 20,
      });

      expect(result.items.map((item) => item.id)).toEqual(expected);
    },
  );

  it("maps TV credits, trailers, and actual season episodes", async () => {
    const fetcher = vi.fn(async (path: string) => {
      if (path === "tv/200") {
        return {
          id: 200,
          name: "A Real Anime",
          first_air_date: "2021-01-01",
          original_language: "ja",
          genres: [{ id: 16, name: "Animation" }],
          seasons: [
            { season_number: 0, episode_count: 2 },
            { season_number: 1, episode_count: 1 },
          ],
          created_by: [{ name: "Creator" }],
        };
      }
      if (path === "tv/200/credits") {
        return { cast: [{ name: "Actor" }] };
      }
      if (path === "tv/200/videos") {
        return {
          results: [
            {
              site: "YouTube",
              type: "Trailer",
              key: "abcdefghijk",
              official: true,
            },
          ],
        };
      }
      if (path === "tv/200/external_ids") {
        return { imdb_id: "tt1234567" };
      }
      if (path === "tv/200/season/1") {
        return {
          season_number: 1,
          name: "Season 1",
          episodes: [
            {
              id: 300,
              episode_number: 1,
              name: "The First Episode",
              still_path: "/still.jpg",
              runtime: 24,
            },
          ],
        };
      }
      throw new Error(`Unexpected TMDB path: ${path}`);
    });
    const provider = createTmdbProvider(fetcher);

    const details = await provider.getDetails("tv-200");

    expect(details).toEqual(
      expect.objectContaining({
        id: "tv-200",
        type: "anime",
        format: "series",
        imdbId: "tt1234567",
        cast: ["Actor"],
        directors: ["Creator"],
        trailerUrl: "https://www.youtube.com/watch?v=abcdefghijk",
        seasonList: [
          {
            number: 1,
            title: "Season 1",
            episodes: [
              expect.objectContaining({
                id: "300",
                number: 1,
                title: "The First Episode",
                runtimeMinutes: 24,
              }),
            ],
          },
        ],
      }),
    );
  });

  it("resolves TasteDive recommendations to matching TMDB titles", async () => {
    const fetcher = vi.fn(
      async (path: string, params?: Record<string, string>) => {
        if (path.startsWith("genre/")) {
          return { genres: [{ id: 18, name: "Drama" }] };
        }
        if (path === "search/multi" && params?.query === "Related Movie") {
          return {
            results: [
              {
                id: 10,
                media_type: "movie",
                title: "Related Movie",
                genre_ids: [18],
              },
              {
                id: 11,
                media_type: "tv",
                name: "Related Movie",
                genre_ids: [18],
              },
            ],
          };
        }
        if (path === "search/multi" && params?.query === "Original Movie") {
          return {
            results: [
              {
                id: 1,
                media_type: "movie",
                title: "Original Movie",
                genre_ids: [18],
              },
            ],
          };
        }
        throw new Error(`Unexpected TMDB path: ${path}`);
      },
    );
    const tasteDiveFetcher = vi.fn(async () => ({
      Similar: {
        Results: [
          { Name: "Related Movie" },
          { Name: "Original Movie" },
          { Name: "" },
        ],
      },
    }));
    const provider = createTmdbProvider(fetcher, tasteDiveFetcher);

    const similar = await provider.getSimilar(
      {
        id: "movie-1",
        type: "movie",
        title: "Original Movie",
        genres: ["Drama"],
      },
      0,
    );

    expect(tasteDiveFetcher).toHaveBeenCalledWith(
      "Original Movie",
      "movie",
      undefined,
    );
    expect(similar.items.map((item) => item.id)).toEqual(["movie-10"]);
  });

  it("requests show recommendations for TV series", async () => {
    const fetcher = vi.fn(async (path: string) => {
      if (path.startsWith("genre/")) {
        return { genres: [{ id: 18, name: "Drama" }] };
      }
      if (path === "search/multi") {
        return {
          results: [
            {
              id: 20,
              media_type: "tv",
              name: "Related Series",
              genre_ids: [18],
            },
          ],
        };
      }
      throw new Error(`Unexpected TMDB path: ${path}`);
    });
    const tasteDiveFetcher = vi.fn(async () => ({
      Similar: { Results: [{ Name: "Related Series" }] },
    }));
    const provider = createTmdbProvider(fetcher, tasteDiveFetcher);

    await provider.getSimilar(
      {
        id: "tv-2",
        type: "series",
        title: "Original Series",
        genres: ["Drama"],
      },
      0,
    );

    expect(tasteDiveFetcher).toHaveBeenCalledWith(
      "Original Series",
      "show",
      undefined,
    );
  });

  it("falls back to paginated TMDB similar titles when TasteDive is blocked", async () => {
    const fetcher = vi.fn(
      async (path: string, params?: Record<string, string>) => {
        if (path.startsWith("genre/")) {
          return { genres: [{ id: 18, name: "Drama" }] };
        }
        if (path === "movie/1/similar") {
          return {
            total_pages: 3,
            results: [
              {
                id: params?.page === "2" ? 11 : 10,
                title:
                  params?.page === "2"
                    ? "Another Related Movie"
                    : "Related Movie",
                genre_ids: [18],
                vote_average: 7.5,
              },
            ],
          };
        }
        throw new Error(`Unexpected TMDB path: ${path}`);
      },
    );
    const tasteDiveFetcher = vi.fn(async () => {
      throw new Error("TasteDive returned 403");
    });
    const provider = createTmdbProvider(fetcher, tasteDiveFetcher);

    const original = {
      id: "movie-1",
      type: "movie" as const,
      title: "Original Movie",
      genres: ["Drama"],
    };
    const firstPage = await provider.getSimilar(original, 0);

    expect(fetcher).toHaveBeenCalledWith(
      "movie/1/similar",
      { page: "1" },
      undefined,
    );
    expect(firstPage.items.map((item) => item.id)).toEqual(["movie-10"]);
    expect(firstPage.nextPage).toBe(2);
    if (!firstPage.nextPage)
      throw new Error("Expected another recommendation page.");

    const secondPage = await provider.getSimilar(original, firstPage.nextPage);

    expect(fetcher).toHaveBeenCalledWith(
      "movie/1/similar",
      { page: "2" },
      undefined,
    );
    expect(secondPage.items.map((item) => item.id)).toEqual(["movie-11"]);
    expect(secondPage.nextPage).toBe(3);
  });

  it("does not invent playback streams for TMDB titles", async () => {
    const provider = createTmdbProvider(vi.fn());

    expect(provider.capabilities.streams).toBe(false);
    expect(await provider.getStreams({ titleId: "movie-10" })).toEqual([]);
  });
});
