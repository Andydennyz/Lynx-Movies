import { describe, expect, it, vi } from "vitest";
import { getWatchOptions } from "./watchmode.ts";

describe("getWatchOptions", () => {
  it("uses the matching TMDB result and returns safe US source links", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce({
        title_results: [
          { id: 101, tmdb_id: 42, tmdb_type: "tv", type: "tv_series" },
          { id: 202, tmdb_id: 42, tmdb_type: "movie", type: "movie" },
        ],
      })
      .mockResolvedValueOnce([
        {
          source_id: 203,
          name: "Stream Service",
          type: "sub",
          region: "US",
          web_url: "https://stream.example/title",
          format: "HD",
        },
        {
          source_id: 204,
          name: "Unsafe URL",
          type: "free",
          region: "US",
          web_url: "javascript:alert(1)",
        },
      ]);

    const options = await getWatchOptions("42", "movie", undefined, fetcher);

    expect(fetcher).toHaveBeenNthCalledWith(
      1,
      "/api/watchmode/search",
      { tmdb_id: "42", media_type: "movie" },
      undefined,
    );
    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      "/api/watchmode/sources",
      { title_id: "202" },
      undefined,
    );
    expect(options).toEqual([
      {
        id: "203-sub",
        name: "Stream Service",
        type: "sub",
        format: "HD",
        url: "https://stream.example/title",
      },
    ]);
  });

  it("returns no options if Watchmode cannot match the TMDB ID", async () => {
    const fetcher = vi.fn().mockResolvedValue({ title_results: [] });

    await expect(
      getWatchOptions("42", "movie", undefined, fetcher),
    ).resolves.toEqual([]);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
