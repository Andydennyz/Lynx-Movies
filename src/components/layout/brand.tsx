import { BRAND_ICON } from "./nav-items.ts";
import { cn } from "@/lib/utils.ts";
import { usePreferencesStore } from "@/stores/preferences-store.ts";

/** Logo mark + configurable application name. */
export default function Brand({ collapsed = false }: { collapsed?: boolean }) {
  const appName = usePreferencesStore((s) => s.appName);
  const Icon = BRAND_ICON;

  return (
    <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
      <div className="relative flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-[oklch(0.746_0.139_233)] shadow-[0_0_24px_-4px_var(--primary)]">
        <Icon className="size-[18px] text-white" />
      </div>
      {!collapsed && (
        <span className="truncate font-display text-[15px] font-semibold tracking-[0.14em]">
          {appName}
        </span>
      )}
    </div>
  );
}
