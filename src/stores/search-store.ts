import { create } from "zustand";
import { persist } from "zustand/middleware";

const MAX_RECENTS = 8;

type SearchState = {
  /** Whether the command palette is open (not persisted). */
  open: boolean;
  recents: string[];
  setOpen: (open: boolean) => void;
  addRecent: (term: string) => void;
  removeRecent: (term: string) => void;
  clearRecents: () => void;
};

export const useSearchStore = create<SearchState>()(
  persist(
    (set) => ({
      open: false,
      recents: [],
      setOpen: (open) => set({ open }),
      addRecent: (term) => {
        const clean = term.trim();
        if (!clean) return;
        set((s) => ({
          recents: [clean, ...s.recents.filter((r) => r.toLowerCase() !== clean.toLowerCase())].slice(
            0,
            MAX_RECENTS,
          ),
        }));
      },
      removeRecent: (term) => set((s) => ({ recents: s.recents.filter((r) => r !== term) })),
      clearRecents: () => set({ recents: [] }),
    }),
    {
      name: "astrid-search",
      // Only recents are saved; the palette always starts closed.
      partialize: (state) => ({ recents: state.recents }),
    },
  ),
);
