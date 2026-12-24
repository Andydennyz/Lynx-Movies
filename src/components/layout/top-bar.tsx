import { Menu, Search, Settings, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button.tsx";
import { preloadRoute } from "@/lib/route-preload.ts";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet.tsx";
import { Kbd } from "@/components/ui/kbd.tsx";
import Brand from "./brand.tsx";
import { ConnectionStatus } from "./desktop-sidebar.tsx";
import { NAV_ITEMS, SETTINGS_ITEM } from "./nav-items.ts";
import SidebarLink from "./sidebar-link.tsx";
import { useSearchStore } from "@/stores/search-store.ts";

const isMac =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad/.test(navigator.platform);

export default function TopBar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const setSearchOpen = useSearchStore((s) => s.setOpen);
  const navigate = useNavigate();
  const preloadSettings = () => preloadRoute(SETTINGS_ITEM.to);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-white/5 bg-background/70 px-4 backdrop-blur-xl md:px-8">
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        aria-label="Open menu"
        onClick={() => setDrawerOpen(true)}
      >
        <Menu className="size-5" />
      </Button>
      <div className="md:hidden">
        <Brand />
      </div>

      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        className="ml-auto hidden h-9 w-full max-w-sm items-center gap-2 rounded-xl bg-white/[0.04] px-3 text-sm text-muted-foreground ring-1 ring-white/8 transition hover:bg-white/[0.07] hover:text-foreground md:ml-0 md:flex"
        aria-label="Search"
      >
        <Search className="size-4" />
        <span className="flex-1 text-left">Search movies, series, anime</span>
        <Kbd>{isMac ? "⌘" : "Ctrl"} K</Kbd>
      </button>

      <div className="ml-auto flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Search"
          onClick={() => setSearchOpen(true)}
        >
          <Search className="size-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="View preferences"
          onPointerEnter={preloadSettings}
          onPointerDown={preloadSettings}
          onFocus={preloadSettings}
          onClick={() => navigate(SETTINGS_ITEM.to)}
        >
          <SlidersHorizontal className="size-[18px]" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="hidden md:inline-flex"
          aria-label="Settings"
          onPointerEnter={preloadSettings}
          onPointerDown={preloadSettings}
          onFocus={preloadSettings}
          onClick={() => navigate(SETTINGS_ITEM.to)}
        >
          <Settings className="size-[18px]" />
        </Button>
      </div>

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent
          side="left"
          className="w-72 border-sidebar-border bg-sidebar p-4"
        >
          <SheetHeader className="p-0 pb-2">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <Brand />
          </SheetHeader>
          <nav aria-label="Drawer" className="flex-1 space-y-1 overflow-y-auto">
            {NAV_ITEMS.map((item) => (
              <SidebarLink
                key={item.to}
                item={item}
                layoutId="drawer-active"
                onNavigate={() => setDrawerOpen(false)}
              />
            ))}
          </nav>
          <div className="space-y-2 pt-3">
            <ConnectionStatus />
            <SidebarLink
              item={SETTINGS_ITEM}
              layoutId="drawer-active"
              onNavigate={() => setDrawerOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
