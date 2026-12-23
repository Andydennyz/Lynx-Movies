import { describe, expect, it } from "vitest";
import type { StreamSource } from "@/services/api/types.ts";
import {
  findNextCandidate,
  initServerState,
  orderSources,
  serverReducer,
} from "./server-queue.ts";

const source = (id: string, server = id): StreamSource => ({
  id,
  server,
  kind: "hls",
  url: `https://${id}.example/stream.m3u8`,
  subtitles: [],
});

describe("server queue", () => {
  it("tries the preferred server first without changing the provider list", () => {
    const sources = [source("one"), source("two"), source("one-hd", "one")];

    expect(orderSources(sources, "one").map((item) => item.id)).toEqual([
      "one",
      "one-hd",
      "two",
    ]);
    expect(sources.map((item) => item.id)).toEqual(["one", "two", "one-hd"]);
  });

  it("falls back to the next unfailed server and ignores stale events", () => {
    const initial = initServerState(["one", "two", "three"]);
    const fallback = serverReducer(initial, {
      type: "fail",
      id: "one",
      reason: "offline",
      autoFallback: true,
    });

    expect(fallback.activeId).toBe("two");
    expect(fallback.health.one).toEqual({
      status: "failed",
      reason: "offline",
    });
    expect(fallback.health.two).toEqual({ status: "connecting" });
    expect(
      serverReducer(fallback, { type: "playing", id: "one", embedded: false }),
    ).toEqual(fallback);
  });

  it("distinguishes a loaded stream from active playback", () => {
    const initial = initServerState(["one", "two"]);
    const loaded = serverReducer(initial, { type: "loaded", id: "one" });
    const playing = serverReducer(loaded, {
      type: "playing",
      id: "one",
      embedded: false,
    });

    expect(loaded.health.one).toEqual({ status: "ready" });
    expect(playing.health.one).toEqual({ status: "playing" });
    expect(serverReducer(loaded, { type: "loaded", id: "two" })).toEqual(
      loaded,
    );
  });

  it("leaves a failed server selected when automatic fallback is disabled", () => {
    const initial = initServerState(["one", "two"]);
    const failed = serverReducer(initial, {
      type: "fail",
      id: "one",
      reason: "offline",
      autoFallback: false,
    });

    expect(failed.activeId).toBe("one");
    expect(findNextCandidate(failed, "one")).toBe("two");
  });

  it("resets health and retries from the preferred queue head", () => {
    const failed = serverReducer(initServerState(["one", "two"]), {
      type: "fail",
      id: "one",
      reason: "offline",
      autoFallback: false,
    });
    const retried = serverReducer(failed, { type: "retryAll" });

    expect(retried.activeId).toBe("one");
    expect(retried.health).toEqual({
      one: { status: "connecting" },
      two: { status: "untested" },
    });
    expect(retried.attempt).toBe(failed.attempt + 1);
  });
});
