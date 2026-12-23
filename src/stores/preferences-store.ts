import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_APP_NAME } from "../app/config.ts";

export type HomeSectionId =
  | "continue-watching"
  | "trending"
  | "popular-movies"
  | "popular-series"
  | "anime"
  | "recently-added"
  | "genres";

export const HOME_SECTION_LABELS: Record<HomeSectionId, string> = {
  "continue-watching": "Continue Watching",
  trending: "Trending Now",
  "popular-movies": "Popular Movies",
  "popular-series": "Popular Series",
  anime: "Anime Universe",
  "recently-added": "Recently Added",
  genres: "Genre exploration",
};

type PreferencesState = {
  appName: string;
  sidebarCollapsed: boolean;
  heroAutoplay: boolean;
  density: "comfortable" | "compact";
  hiddenHomeSections: HomeSectionId[];
  /** Player: server name tried first when available. */
  preferredServer?: string;
  /** Player: switch to the next server automatically when one fails. */
  autoFallback: boolean;
  /** Player: start the next episode after a short countdown. */
  autoplayNext: boolean;
  theaterMode: boolean;
  volume: number;
  muted: boolean;
  setAppName: (name: string) => void;
  setPreferredServer: (server: string | undefined) => void;
  setAutoFallback: (value: boolean) => void;
  setAutoplayNext: (value: boolean) => void;
  toggleTheaterMode: () => void;
  setVolume: (volume: number, muted: boolean) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setHeroAutoplay: (value: boolean) => void;
  setDensity: (value: "comfortable" | "compact") => void;
  toggleHomeSection: (id: HomeSectionId) => void;
};

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      appName: DEFAULT_APP_NAME,
      sidebarCollapsed: false,
      heroAutoplay: true,
      density: "comfortable",
      hiddenHomeSections: [],
      autoFallback: true,
      autoplayNext: true,
      theaterMode: false,
      volume: 1,
      muted: false,
      setAppName: (name) => set({ appName: name.trim() || DEFAULT_APP_NAME }),
      setPreferredServer: (server) => set({ preferredServer: server }),
      setAutoFallback: (value) => set({ autoFallback: value }),
      setAutoplayNext: (value) => set({ autoplayNext: value }),
      toggleTheaterMode: () => set((s) => ({ theaterMode: !s.theaterMode })),
      setVolume: (volume, muted) =>
        set({ volume: Math.min(1, Math.max(0, volume)), muted }),
      toggleSidebar: () =>
        set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      setHeroAutoplay: (value) => set({ heroAutoplay: value }),
      setDensity: (value) => set({ density: value }),
      toggleHomeSection: (id) =>
        set((s) => ({
          hiddenHomeSections: s.hiddenHomeSections.includes(id)
            ? s.hiddenHomeSections.filter((x) => x !== id)
            : [...s.hiddenHomeSections, id],
        })),
    }),
    { name: "astrid-preferences" },
  ),
);
