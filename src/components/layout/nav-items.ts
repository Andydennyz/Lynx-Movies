import {
  Clapperboard,
  Clock,
  Compass,
  Film,
  History,
  Home,
  Layers,
  Sparkles,
  Tv,
  Bookmark,
  PlayCircle,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  /** False until the page exists; the nav shows a "coming soon" toast instead. */
  ready: boolean;
  /** Shown in the mobile bottom bar. */
  primary?: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", to: "/", icon: Home, ready: true, primary: true },
  {
    label: "Explore",
    to: "/explore",
    icon: Compass,
    ready: true,
    primary: true,
  },
  { label: "Movies", to: "/movies", icon: Film, ready: true },
  { label: "TV Series", to: "/series", icon: Tv, ready: true },
  { label: "Anime", to: "/anime", icon: Sparkles, ready: true, primary: true },
  { label: "Genres", to: "/genres", icon: Layers, ready: true },
  {
    label: "My Watchlist",
    to: "/watchlist",
    icon: Bookmark,
    ready: true,
    primary: true,
  },
  {
    label: "Continue Watching",
    to: "/continue",
    icon: PlayCircle,
    ready: false,
  },
  { label: "Watch History", to: "/history", icon: History, ready: false },
  { label: "Recently Added", to: "/recent", icon: Clock, ready: true },
];

export const SETTINGS_ITEM: NavItem = {
  label: "Settings",
  to: "/settings",
  icon: Settings,
  ready: false,
};

export const BRAND_ICON = Clapperboard;
