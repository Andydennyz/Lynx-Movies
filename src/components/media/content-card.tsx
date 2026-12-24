import { Bookmark, BookmarkCheck, Info, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { cn } from "@/lib/utils.ts";
import { titlePath } from "@/lib/routes.ts";
import { preloadRoute } from "@/lib/route-preload.ts";
import { prefetchTitleDetails } from "@/hooks/use-title-details.ts";
import type { ContentSummary } from "@/services/api/types.ts";
import { useIsInWatchlist, useLibraryStore } from "@/stores/library-store.ts";
import Artwork from "./artwork.tsx";
import { NewBadge, RatingBadge, TypeBadge } from "./badges.tsx";
import { getMetaLine, TYPE_LABELS } from "./format.ts";

type Props = {
  item: ContentSummary;
  variant?: "poster" | "landscape";
  className?: string;
};

function QuickAction({
  label,
  onClick,
  active,
  children,
}: {
  label: string;
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "flex size-8 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active && "bg-primary text-primary-foreground hover:bg-primary",
      )}
    >
      {children}
    </button>
  );
}

/** Reusable title card (poster or landscape) with hover quick-actions. */
export default function ContentCard({ item, variant = "poster", className }: Props) {
  const inWatchlist = useIsInWatchlist(item.id);
  const toggleWatchlist = useLibraryStore((s) => s.toggleWatchlist);
  const navigate = useNavigate();
  const openDetails = () => {
    prefetchTitleDetails(item.id);
    navigate(titlePath(item.id));
  };
  const landscape = variant === "landscape";
  const image = landscape ? (item.backdropUrl ?? item.posterUrl) : item.posterUrl;

  const handleWatchlist = () => {
    toggleWatchlist(item);
    toast(inWatchlist ? `Removed ${item.title} from watchlist` : `Added ${item.title} to watchlist`);
  };

  return (
    <article
      className={cn(
        "group/card relative shrink-0 snap-start",
        landscape ? "w-[280px] sm:w-[320px]" : "w-[140px] sm:w-[168px] lg:w-[184px]",
        className,
      )}
    >
      <div
        tabIndex={0}
        role="button"
        aria-label={`${item.title}, ${TYPE_LABELS[item.type]}`}
        onPointerEnter={() => preloadRoute(titlePath(item.id))}
        onPointerDown={() => preloadRoute(titlePath(item.id))}
        onFocus={() => preloadRoute(titlePath(item.id))}
        onClick={openDetails}
        onKeyDown={(e) => {
          if (e.key === "Enter") openDetails();
        }}
        className={cn(
          "relative cursor-pointer overflow-hidden rounded-2xl ring-1 ring-white/8 transition duration-300",
          "group-hover/card:-translate-y-1 group-hover/card:ring-primary/50 group-hover/card:shadow-[0_18px_40px_-12px_rgba(139,92,246,0.45)]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          landscape ? "aspect-video" : "aspect-[2/3]",
        )}
      >
        <Artwork
          src={image}
          alt={item.title}
          className="size-full"
          imgClassName="transition-transform duration-500 group-hover/card:scale-[1.06]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />

        <div className="absolute left-2 top-2 flex items-center gap-1">
          <TypeBadge type={item.type} />
          {item.isNew && <NewBadge />}
        </div>
        <RatingBadge rating={item.rating} className="absolute right-2 top-2" />

        <div className="absolute inset-x-0 bottom-0 flex translate-y-2 items-center gap-1.5 p-2.5 opacity-0 transition duration-300 group-focus-within/card:translate-y-0 group-focus-within/card:opacity-100 group-hover/card:translate-y-0 group-hover/card:opacity-100">
          <QuickAction label={`Open ${item.title}`} onClick={openDetails}>
            <Play className="size-3.5 fill-current" />
          </QuickAction>
          <QuickAction label={`View details for ${item.title}`} onClick={openDetails}>
            <Info className="size-3.5" />
          </QuickAction>
          <QuickAction
            label={inWatchlist ? "Remove from watchlist" : "Add to watchlist"}
            onClick={handleWatchlist}
            active={inWatchlist}
          >
            {inWatchlist ? (
              <BookmarkCheck className="size-3.5" />
            ) : (
              <Bookmark className="size-3.5" />
            )}
          </QuickAction>
        </div>
      </div>

      <div className="mt-2.5 px-0.5">
        <h3 className="truncate text-sm font-semibold">{item.title}</h3>
        <p className="truncate text-xs text-muted-foreground">{getMetaLine(item)}</p>
      </div>
    </article>
  );
}
