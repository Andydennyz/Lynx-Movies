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
      </div>
      <MobileBottomNav />
      <SearchPalette />
    </div>
  );
}
