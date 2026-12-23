import { Database, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { cn } from "@/lib/utils.ts";
import { contentProvider } from "@/services/providers/provider-registry.ts";
import { usePreferencesStore } from "@/stores/preferences-store.ts";
import Brand from "./brand.tsx";
import { NAV_ITEMS, SETTINGS_ITEM } from "./nav-items.ts";
import SidebarLink from "./sidebar-link.tsx";

/** API connection indicator. Reflects the configured provider, not a live ping. */
export function ConnectionStatus({ collapsed }: { collapsed?: boolean }) {
  const isMock = contentProvider.origin === "mock";
  const label = isMock ? "Sample data" : "Live API";

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-xl bg-white/[0.03] px-3 py-2 ring-1 ring-white/5",
        collapsed && "justify-center px-0",
      )}
      title={isMock ? "No API connected - showing sample data" : "Live API configured"}
    >
      <span
        className={cn(
          "size-2 shrink-0 rounded-full",
          isMock ? "bg-amber-400" : "bg-emerald-400",
        )}
        aria-hidden
      />
      {!collapsed && (
        <div className="min-w-0 leading-tight">
          <p className="truncate text-xs font-medium">{label}</p>
          <p className="truncate text-[11px] text-muted-foreground">
            {isMock ? "No API connected" : "Configured"}
          </p>
        </div>
      )}
      <span className="sr-only">{isMock ? "API not connected" : "API configured"}</span>
    </div>
  );
}

export default function DesktopSidebar() {
  const collapsed = usePreferencesStore((s) => s.sidebarCollapsed);
  const toggle = usePreferencesStore((s) => s.toggleSidebar);

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar/80 p-3 backdrop-blur-xl transition-[width] duration-300 md:flex",
        collapsed ? "w-[72px]" : "w-64",
      )}
    >
      <div className={cn("flex h-12 items-center", collapsed ? "justify-center" : "px-2")}>
        <Brand collapsed={collapsed} />
      </div>

      <nav aria-label="Main" className="mt-4 flex-1 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <SidebarLink
            key={item.to}
            item={item}
            collapsed={collapsed}
            layoutId="sidebar-active"
          />
        ))}
      </nav>

      <div className="space-y-2 pt-3">
        <ConnectionStatus collapsed={collapsed} />
        <SidebarLink item={SETTINGS_ITEM} collapsed={collapsed} layoutId="sidebar-active" />
        <Button
          variant="ghost"
          size={collapsed ? "icon" : "sm"}
          className={cn("w-full text-muted-foreground", !collapsed && "justify-start gap-3 px-3")}
          onClick={toggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen className="size-4" />
          ) : (
            <>
              <PanelLeftClose className="size-4" />
              <span className="text-sm">Collapse</span>
            </>
          )}
        </Button>
        {!collapsed && contentProvider.origin === "mock" && (
          <Badge variant="secondary" className="w-full justify-center gap-1.5 text-[10px]">
            <Database className="size-3" /> Mock provider active
          </Badge>
        )}
      </div>
    </aside>
  );
}
