import { describe, expect, it, vi } from "vitest";
import { getNextTvmazeEpisode } from "./tvmaze.ts";

describe("getNextTvmazeEpisode", () => {
  it("uses the exact IMDb match and selects the earliest upcoming episode", async () => {
    const futureDate = new Date(Date.now() + 10 * 86_400_000)
      .toISOString()
      .slice(0, 10);
    const laterDate = new Date(Date.now() + 20 * 86_400_000)
      .toISOString()
      .slice(0, 10);
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce([
        {
          show: {
            id: 1,
            externals: { imdb: "tt0000001" },
          },
        },
        {
          show: {
            id: 2,
            externals: { imdb: "tt1234567" },
          },
        },
      ])
      .mockResolvedValueOnce([
        {
          name: "Later Episode",
          season: 2,
          number: 4,
          airdate: laterDate,
          url: "https://www.tvmaze.com/episodes/42/later",
        },
        {
          name: "Next Episode",
          season: 2,
          number: 3,
          airdate: futureDate,
          url: "https://www.tvmaze.com/episodes/41/next",
        },
      ]);

    const result = await getNextTvmazeEpisode(
      "tt1234567",
      "Example Show",
      undefined,
      fetcher,
    );

    expect(fetcher).toHaveBeenNthCalledWith(
      1,
      "/api/tvmaze/search",
      { imdb_id: "tt1234567", title: "Example Show" },
      undefined,
    );
    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      "/api/tvmaze/shows/2/episodes",
      undefined,
      undefined,
    );
    expect(result).toEqual({
      name: "Next Episode",
      season: 2,
      number: 3,
      airDate: futureDate,
      tvmazeUrl: "https://www.tvmaze.com/episodes/41/next",
    });
  });

  it("returns no episode when the show cannot be matched", async () => {
    const fetcher = vi.fn().mockResolvedValue([]);

    await expect(
      getNextTvmazeEpisode("tt1234567", "Unknown Show", undefined, fetcher),
    ).resolves.toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
