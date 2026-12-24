export const loadExplorePage = () => import("../pages/browse/explore.tsx");
export const loadCategoryPage = () => import("../pages/browse/category.tsx");
export const loadGenresPage = () => import("../pages/genres/page.tsx");
export const loadRecentPage = () => import("../pages/recent/page.tsx");
export const loadWatchlistPage = () => import("../pages/watchlist/page.tsx");
export const loadContinuePage = () => import("../pages/continue/page.tsx");
export const loadHistoryPage = () => import("../pages/history/page.tsx");
export const loadSettingsPage = () => import("../pages/settings/page.tsx");
export const loadTitlePage = () => import("../pages/title/page.tsx");
export const loadWatchPage = () => import("../pages/watch/page.tsx");

const routeLoaders: Record<string, () => Promise<unknown>> = {
  "/explore": loadExplorePage,
  "/movies": loadCategoryPage,
  "/series": loadCategoryPage,
  "/anime": loadCategoryPage,
  "/genres": loadGenresPage,
  "/recent": loadRecentPage,
  "/watchlist": loadWatchlistPage,
  "/continue": loadContinuePage,
  "/history": loadHistoryPage,
  "/settings": loadSettingsPage,
};

/** Starts downloading a route chunk before navigation when the user shows intent. */
export function preloadRoute(to: string): void {
  const pathname = to.split("?")[0]?.split("#")[0] ?? "";
  const loader =
    pathname.startsWith("/title/") ? loadTitlePage :
    pathname.startsWith("/watch/") ? loadWatchPage :
    routeLoaders[pathname];
  if (loader) void loader().catch(() => {});
}
