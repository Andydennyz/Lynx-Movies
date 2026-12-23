import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ContentSummary } from "../services/api/types.ts";

/** Minimal metadata kept locally so library pages work without refetching. */
export type SavedTitle = Pick<
  ContentSummary,
  "id" | "type" | "title" | "year" | "posterUrl" | "backdropUrl" | "rating"
> & { addedAt: string };

export type ProgressEntry = SavedTitle & {
  /** 0-1 fraction watched. */
  progress: number;
  episodeLabel?: string;
  /** Where to resume, in seconds. */
  positionSeconds?: number;
  season?: number;
  episode?: number;
  updatedAt: string;
};

export type ProgressUpdate = {
  item: ContentSummary;
  positionSeconds: number;
  durationSeconds: number;
  season?: number;
  episode?: number;
  episodeLabel?: string;
  /** The title is complete, so it should leave Continue Watching. */
  completed?: boolean;
};

type LibraryState = {
  watchlist: SavedTitle[];
  continueWatching: ProgressEntry[];
  watchHistory: ProgressEntry[];
  toggleWatchlist: (item: ContentSummary) => void;
  saveProgress: (update: ProgressUpdate) => void;
  removeContinueWatching: (id: string) => void;
  removeWatchHistory: (id: string) => void;
  clearWatchHistory: () => void;
};

/** Keeps the local list small; oldest entries drop off first. */
const MAX_CONTINUE_ENTRIES = 30;
const MAX_HISTORY_ENTRIES = 100;

const toSaved = (item: ContentSummary): SavedTitle => ({
  id: item.id,
  type: item.type,
  title: item.title,
  year: item.year,
  posterUrl: item.posterUrl,
  backdropUrl: item.backdropUrl,
  rating: item.rating,
  addedAt: new Date().toISOString(),
});

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set) => ({
      watchlist: [],
      continueWatching: [],
      watchHistory: [],
      toggleWatchlist: (item) =>
        set((s) => ({
          watchlist: s.watchlist.some((w) => w.id === item.id)
            ? s.watchlist.filter((w) => w.id !== item.id)
            : [toSaved(item), ...s.watchlist],
        })),
      saveProgress: ({
        item,
        positionSeconds,
        durationSeconds,
        season,
        episode,
        episodeLabel,
        completed,
      }) =>
        set((s) => {
          if (
            !(durationSeconds > 0) ||
            !Number.isFinite(positionSeconds) ||
            !Number.isFinite(durationSeconds)
          ) {
            return s;
          }
          const now = new Date().toISOString();
          const existing = s.continueWatching.find((c) => c.id === item.id);
          const existingHistory = s.watchHistory.find((c) => c.id === item.id);
          const entry: ProgressEntry = {
            ...toSaved(item),
            addedAt: existing?.addedAt ?? now,
            progress: Math.min(
              1,
              Math.max(0, positionSeconds / durationSeconds),
            ),
            positionSeconds,
            season,
            episode,
            episodeLabel,
            updatedAt: now,
          };
          const others = s.continueWatching.filter((c) => c.id !== item.id);
          const historyEntry: ProgressEntry = {
            ...entry,
            addedAt: existingHistory?.addedAt ?? now,
          };
          const otherHistory = s.watchHistory.filter((c) => c.id !== item.id);
          return {
            continueWatching: completed
              ? others
              : [entry, ...others].slice(0, MAX_CONTINUE_ENTRIES),
            watchHistory: [historyEntry, ...otherHistory].slice(
              0,
              MAX_HISTORY_ENTRIES,
            ),
          };
        }),
      removeContinueWatching: (id) =>
        set((s) => ({
          continueWatching: s.continueWatching.filter((c) => c.id !== id),
        })),
      removeWatchHistory: (id) =>
        set((s) => ({
          watchHistory: s.watchHistory.filter((entry) => entry.id !== id),
        })),
      clearWatchHistory: () => set({ watchHistory: [] }),
    }),
    { name: "astrid-library" },
  ),
);

export function useIsInWatchlist(id: string): boolean {
  return useLibraryStore((s) => s.watchlist.some((w) => w.id === id));
}
