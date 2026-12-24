import { describe, expect, it, vi } from "vitest";
import { handleTvmazeProxy } from "./tvmaze-proxy.ts";

describe("handleTvmazeProxy", () => {
  it("forwards a title search without forwarding unrelated input", async () => {
    const fetcher = vi.fn(
      async (_request: Request, _init?: RequestInit) =>
        new Response("[]", {
          headers: { "Content-Type": "application/json" },
        }),
    );
    const response = await handleTvmazeProxy(
      new Request(
        "https://app.example/api/tvmaze/search?title=Example%20Show&imdb_id=tt1234567&apiKey=ignored",
      ),
      fetcher,
    );

    const [upstreamRequest] = fetcher.mock.calls[0]!;
    const upstreamUrl = new URL(upstreamRequest.url);
    expect(upstreamUrl.origin).toBe("https://api.tvmaze.com");
    expect(upstreamUrl.pathname).toBe("/search/shows");
    expect(upstreamUrl.searchParams.get("q")).toBe("Example Show");
    expect(upstreamUrl.searchParams.has("apiKey")).toBe(false);
    expect(response.status).toBe(200);
  });

  it("validates request paths, IDs and methods", async () => {
    const fetcher = vi.fn();
    const badId = await handleTvmazeProxy(
      new Request("https://app.example/api/tvmaze/shows/0/episodes"),
      fetcher,
    );
    const badMethod = await handleTvmazeProxy(
      new Request(
        "https://app.example/api/tvmaze/search?title=Show&imdb_id=tt1234567",
        {
          method: "POST",
        },
      ),
      fetcher,
    );

    expect(badId.status).toBe(404);
    expect(badMethod.status).toBe(405);
    expect(fetcher).not.toHaveBeenCalled();
  });
});
