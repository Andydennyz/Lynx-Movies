import { useEffect } from "react";
import { useSearchStore } from "@/stores/search-store.ts";

/** Registers Ctrl/Cmd+K to toggle the search palette. */
export function useSearchShortcut() {
  const setOpen = useSearchStore((s) => s.setOpen);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(!useSearchStore.getState().open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setOpen]);
}
