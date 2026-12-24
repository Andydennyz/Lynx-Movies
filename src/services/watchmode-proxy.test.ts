import { describe, expect, it, vi } from "vitest";
import { handleWatchmodeProxy } from "./watchmode-proxy.ts";

describe("handleWatchmodeProxy", () => {
  it("searches by the matching TMDB media ID and authenticates in a header", async () => {
    const fetcher = vi.fn(
      async (_request: Request, _init?: RequestInit) =>
        new Response('{"title_results":[]}', {
          headers: { "Content-Type": "application/json" },
        }),
    );
    const response = await handleWatchmodeProxy(
      new Request(
        "https://app.example/api/watchmode/search?tmdb_id=42&media_type=movie&apiKey=client-key",
      ),
      "server-key",
      fetcher,
    );

    const [upstreamRequest, init] = fetcher.mock.calls[0]!;
    const upstreamUrl = new URL(upstreamRequest.url);
    expect(upstreamUrl.pathname).toBe("/v1/search/");
    expect(upstreamUrl.searchParams.get("search_field")).toBe("tmdb_movie_id");
    expect(upstreamUrl.searchParams.get("search_value")).toBe("42");
    expect(upstreamUrl.searchParams.has("apiKey")).toBe(false);
    expect(new Headers(init?.headers).get("X-API-Key")).toBe("server-key");
    expect(await response.text()).not.toContain("server-key");
  });

  it("restricts source lookup to the configured US region", async () => {
    const fetcher = vi.fn(
      async (_request: Request, _init?: RequestInit) => new Response("[]"),
    );
    await handleWatchmodeProxy(
      new Request(
        "https://app.example/api/watchmode/sources?title_id=123&regions=CA",
      ),
      "server-key",
      fetcher,
    );

    const [upstreamRequest] = fetcher.mock.calls[0]!;
    const upstreamUrl = new URL(upstreamRequest.url);
    expect(upstreamUrl.pathname).toBe("/v1/title/123/sources/");
    expect(upstreamUrl.searchParams.get("regions")).toBe("US");
  });

  it("rejects malformed identifiers and reports missing credentials", async () => {
    const fetcher = vi.fn();
    const invalidSearch = await handleWatchmodeProxy(
      new Request(
        "https://app.example/api/watchmode/search?tmdb_id=../3&media_type=movie",
      ),
      "server-key",
      fetcher,
    );
    const missingKey = await handleWatchmodeProxy(
      new Request("https://app.example/api/watchmode/sources?title_id=123"),
      undefined,
      fetcher,
    );

    expect(invalidSearch.status).toBe(400);
    expect(missingKey.status).toBe(503);
    expect(fetcher).not.toHaveBeenCalled();
  });
});
