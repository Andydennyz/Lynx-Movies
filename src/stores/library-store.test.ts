import { afterEach, describe, expect, it } from "vitest";
import type { ContentSummary } from "@/services/api/types.ts";
import { useLibraryStore } from "./library-store.ts";

const item = (id: string): ContentSummary => ({
  id,
  type: "movie",
  title: id,
  genres: [],
});

afterEach(() => {
  useLibraryStore.setState({
    watchlist: [],
    continueWatching: [],
    watchHistory: [],
  });
  localStorage.removeItem("astrid-library");
});

describe("library watch history", () => {
  it("tracks progress in continue watching and history independently", () => {
    useLibraryStore.getState().saveProgress({
      item: item("movie-1"),
      positionSeconds: 30,
      durationSeconds: 120,
    });

    expect(useLibraryStore.getState().continueWatching).toHaveLength(1);
    expect(useLibraryStore.getState().watchHistory).toHaveLength(1);

    useLibraryStore.getState().removeContinueWatching("movie-1");

    expect(useLibraryStore.getState().continueWatching).toHaveLength(0);
    expect(useLibraryStore.getState().watchHistory).toHaveLength(1);
  });

  it("updates a watched title instead of duplicating its history entry", () => {
    const saveProgress = (id: string, positionSeconds: number) =>
      useLibraryStore.getState().saveProgress({
        item: item(id),
        positionSeconds,
        durationSeconds: 120,
      });

    saveProgress("movie-1", 15);
    saveProgress("movie-2", 30);
    saveProgress("movie-1", 45);

    const history = useLibraryStore.getState().watchHistory;
    expect(history.map((entry) => entry.id)).toEqual(["movie-1", "movie-2"]);
    expect(history[0]?.positionSeconds).toBe(45);
  });

  it("removes completed titles from continue watching but keeps their history", () => {
    useLibraryStore.getState().saveProgress({
      item: item("movie-1"),
      positionSeconds: 30,
      durationSeconds: 120,
    });

    useLibraryStore.getState().saveProgress({
      item: item("movie-1"),
      positionSeconds: 120,
      durationSeconds: 120,
      completed: true,
    });

    expect(useLibraryStore.getState().continueWatching).toHaveLength(0);
    expect(useLibraryStore.getState().watchHistory[0]?.progress).toBe(1);
  });

  it("removes or clears history without changing continue watching", () => {
    useLibraryStore.getState().saveProgress({
      item: item("movie-1"),
      positionSeconds: 30,
      durationSeconds: 120,
    });

    useLibraryStore.getState().removeWatchHistory("movie-1");
    expect(useLibraryStore.getState().continueWatching).toHaveLength(1);
    expect(useLibraryStore.getState().watchHistory).toHaveLength(0);

    useLibraryStore.getState().saveProgress({
      item: item("movie-1"),
      positionSeconds: 45,
      durationSeconds: 120,
    });
    useLibraryStore.getState().clearWatchHistory();

    expect(useLibraryStore.getState().continueWatching).toHaveLength(1);
    expect(useLibraryStore.getState().watchHistory).toHaveLength(0);
  });
});
