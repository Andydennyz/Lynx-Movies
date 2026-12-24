import { describe, expect, it, vi } from "vitest";
import { handleTmdbProxy } from "./tmdb-proxy.ts";

describe("handleTmdbProxy", () => {
  it("forwards only allowed TMDB paths and query parameters with server auth", async () => {
    const fetcher = vi.fn(
      async (_request: Request, _init?: RequestInit) =>
        new Response('{"results":[]}', {
          headers: { "Content-Type": "application/json" },
        }),
    );
    const response = await handleTmdbProxy(
      new Request(
        "https://app.example/api/tmdb/search/multi?query=Arrival&page=2&api_key=must-not-forward",
      ),
      "test-token",
      fetcher,
    );

    expect(response.status).toBe(200);
    const [upstreamRequest, init] = fetcher.mock.calls[0]!;
    const upstreamUrl = new URL(upstreamRequest.url);
    expect(upstreamUrl.origin).toBe("https://api.themoviedb.org");
    expect(upstreamUrl.pathname).toBe("/3/search/multi");
    expect(upstreamUrl.searchParams.get("query")).toBe("Arrival");
    expect(upstreamUrl.searchParams.get("page")).toBe("2");
    expect(upstreamUrl.searchParams.has("api_key")).toBe(false);
    expect(new Headers(init?.headers).get("Authorization")).toBe(
      "Bearer test-token",
    );
    expect(await response.text()).not.toContain("test-token");
  });

  it("rejects unsupported methods and endpoint paths", async () => {
    const fetcher = vi.fn();
    const methodResponse = await handleTmdbProxy(
      new Request("https://app.example/api/tmdb/movie/popular", {
        method: "POST",
      }),
      "test-token",
      fetcher,
    );
    const pathResponse = await handleTmdbProxy(
      new Request("https://app.example/api/tmdb/account"),
      "test-token",
      fetcher,
    );

    expect(methodResponse.status).toBe(405);
    expect(pathResponse.status).toBe(404);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("allows TV external IDs for exact TVmaze matching", async () => {
    const fetcher = vi.fn(
      async (_request: Request, _init?: RequestInit) =>
        new Response('{"imdb_id":"tt1234567"}'),
    );
    const response = await handleTmdbProxy(
      new Request("https://app.example/api/tmdb/tv/200/external_ids"),
      "test-token",
      fetcher,
    );

    expect(response.status).toBe(200);
    expect(new URL(fetcher.mock.calls[0]![0].url).pathname).toBe(
      "/3/tv/200/external_ids",
    );
  });

  it("reports missing server credentials without contacting TMDB", async () => {
    const fetcher = vi.fn();
    const response = await handleTmdbProxy(
      new Request("https://app.example/api/tmdb/trending/all/week"),
      undefined,
      fetcher,
    );

    expect(response.status).toBe(503);
    expect(fetcher).not.toHaveBeenCalled();
  });
});
