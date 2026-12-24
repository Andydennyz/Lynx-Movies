import { motion } from "motion/react";
import { NavLink, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { cn } from "@/lib/utils.ts";
import { preloadRoute } from "@/lib/route-preload.ts";
import type { NavItem } from "./nav-items.ts";

type Props = {
  item: NavItem;
  collapsed?: boolean;
  layoutId: string;
  onNavigate?: () => void;
};

const COMING_SOON = "Coming soon in a future milestone!";

/** One sidebar/drawer entry with an animated active indicator. */
export default function SidebarLink({
  item,
  collapsed = false,
  layoutId,
  onNavigate,
}: Props) {
  const { pathname } = useLocation();
  const active = item.ready && pathname === item.to;
  const Icon = item.icon;
  const preload = () => preloadRoute(item.to);

  const content = (
    <>
      {active && (
        <motion.span
          layoutId={layoutId}
          className="absolute inset-0 rounded-xl bg-primary/15 ring-1 ring-primary/30"
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
        />
      )}
      {active && (
        <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-primary shadow-[0_0_12px_var(--primary)]" />
      )}
      <Icon
        className={cn(
          "relative size-[18px] shrink-0 transition-colors",
          active ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
        )}
      />
      {!collapsed && (
        <span className="relative truncate text-sm font-medium">{item.label}</span>
      )}
    </>
  );

  const className = cn(
    "group relative flex h-10 items-center gap-3 rounded-xl px-3 transition-colors",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    collapsed && "justify-center px-0",
    active ? "text-foreground" : "text-muted-foreground hover:bg-white/5 hover:text-foreground",
  );

  if (!item.ready) {
    return (
      <button
        type="button"
        title={collapsed ? item.label : undefined}
        aria-label={item.label}
        className={cn(className, "w-full cursor-pointer text-left")}
        onClick={() => {
          toast(COMING_SOON);
          onNavigate?.();
        }}
      >
        {content}
      </button>
    );
  }

  return (
    <NavLink
      to={item.to}
      end
      title={collapsed ? item.label : undefined}
      aria-label={item.label}
      className={className}
      onPointerEnter={preload}
      onPointerDown={preload}
      onFocus={preload}
      onClick={onNavigate}
    >
      {content}
    </NavLink>
  );
}
