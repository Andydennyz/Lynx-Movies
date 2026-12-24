import { describe, expect, it, vi } from "vitest";
import { handleTasteDiveProxy } from "./tastedive-proxy.ts";

describe("handleTasteDiveProxy", () => {
  it("adds the server key and only forwards validated recommendation inputs", async () => {
    const fetcher = vi.fn(
      async (_request: Request, _init?: RequestInit) =>
        new Response('{"Similar":{"Results":[]}}', {
          headers: { "Content-Type": "application/json" },
        }),
    );
    const response = await handleTasteDiveProxy(
      new Request(
        "https://app.example/api/tastedive?title=Arrival&type=movie&k=client-key",
      ),
      "server-key",
      fetcher,
    );

    expect(response.status).toBe(200);
    const [upstreamRequest] = fetcher.mock.calls[0]!;
    const upstreamUrl = new URL(upstreamRequest.url);
    expect(upstreamUrl.origin).toBe("https://tastedive.com");
    expect(upstreamUrl.pathname).toBe("/api/similar");
    expect(upstreamUrl.searchParams.get("q")).toBe("movie:Arrival");
    expect(upstreamUrl.searchParams.get("type")).toBe("movie");
    expect(upstreamUrl.searchParams.get("limit")).toBe("10");
    expect(upstreamUrl.searchParams.get("k")).toBe("server-key");
    expect(await response.text()).not.toContain("server-key");
  });

  it("rejects unsupported requests and missing credentials without fetching", async () => {
    const fetcher = vi.fn();
    const invalidType = await handleTasteDiveProxy(
      new Request("https://app.example/api/tastedive?title=Arrival&type=book"),
      "server-key",
      fetcher,
    );
    const missingKey = await handleTasteDiveProxy(
      new Request("https://app.example/api/tastedive?title=Arrival&type=movie"),
      undefined,
      fetcher,
    );

    expect(invalidType.status).toBe(400);
    expect(missingKey.status).toBe(503);
    expect(fetcher).not.toHaveBeenCalled();
  });
});
