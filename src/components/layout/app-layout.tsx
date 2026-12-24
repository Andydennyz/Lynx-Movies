import { Outlet } from "react-router-dom";
import { useSearchShortcut } from "@/hooks/use-search-shortcut.ts";
import DesktopSidebar from "./desktop-sidebar.tsx";
import MobileBottomNav from "./mobile-bottom-nav.tsx";
import SearchPalette from "./search-palette.tsx";
import TopBar from "./top-bar.tsx";

export default function AppLayout() {
  useSearchShortcut();

  return (
    <div className="flex min-h-screen bg-background">
      <DesktopSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="flex-1 pb-20 md:pb-10">
          <Outlet />
        </main>
        <footer className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-white/5 px-4 py-4 text-center text-xs text-muted-foreground">
          <a
            href="https://www.themoviedb.org/"
            target="_blank"
            rel="noreferrer"
            aria-label="The Movie Database"
          >
            <img
              src="https://www.themoviedb.org/assets/2/v4/logos/blue_long_2.svg"
              alt="The Movie Database (TMDB)"
              className="h-4 w-auto"
            />
          </a>
          <span>
            This product uses the TMDB API but is not endorsed or certified by
            TMDB.
          </span>
        </footer>
      </div>
      <MobileBottomNav />
      <SearchPalette />
    </div>
  );
}
