import { NavLink } from "react-router-dom";
import { toast } from "sonner";
import { cn } from "@/lib/utils.ts";
import { preloadRoute } from "@/lib/route-preload.ts";
import { NAV_ITEMS } from "./nav-items.ts";

const items = NAV_ITEMS.filter((i) => i.primary);

/** Compact bottom navigation for phones. */
export default function MobileBottomNav() {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-around">
        {items.map(({ to, label, icon: Icon, ready }) => {
          const base =
            "flex h-14 w-full flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors";
          return (
            <li key={to} className="flex-1">
              {ready ? (
                <NavLink
                  to={to}
                  end
                  className={({ isActive }) =>
                    cn(base, isActive ? "text-primary" : "text-muted-foreground")
                  }
                  onPointerDown={() => preloadRoute(to)}
                  onFocus={() => preloadRoute(to)}
                >
                  <Icon className="size-5" />
                  {label.replace("My ", "")}
                </NavLink>
              ) : (
                <button
                  type="button"
                  className={cn(base, "text-muted-foreground")}
                  onClick={() => toast("Coming soon in a future milestone!")}
                >
                  <Icon className="size-5" />
                  {label.replace("My ", "")}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
