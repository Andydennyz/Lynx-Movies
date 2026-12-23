import { useCallback } from "react";

/**
 * Returns a ref callback for a sentinel element. `onReach` fires whenever the
 * sentinel scrolls into (or stays in) view while `enabled` is true.
 */
export function useLoadMoreSentinel(onReach: () => void, enabled: boolean) {
  return useCallback(
    (node: HTMLElement | null) => {
      if (!node || !enabled) return;
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) onReach();
        },
        { rootMargin: "400px 0px" },
      );
      observer.observe(node);
      return () => observer.disconnect();
    },
    [onReach, enabled],
  );
}
