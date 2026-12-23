import { Play, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { watchPath } from "@/lib/routes.ts";
import { cn } from "@/lib/utils.ts";
import type { ProgressEntry } from "@/stores/library-store.ts";
import { useLibraryStore } from "@/stores/library-store.ts";
import Artwork from "./artwork.tsx";

/** Landscape card with playback progress and a remove action. */
export default function ContinueCard({
  entry,
  className,
  onRemove,
  removeLabel,
}: {
  entry: ProgressEntry;
  className?: string;
  onRemove?: () => void;
  removeLabel?: string;
}) {
  const remove = useLibraryStore((s) => s.removeContinueWatching);
  const navigate = useNavigate();
  const openDetails = () =>
    navigate(
      watchPath(entry.id, entry.season, entry.episode, entry.positionSeconds),
    );
  const percent = Math.min(100, Math.max(0, Math.round(entry.progress * 100)));

  return (
    <article
      className={cn(
        "group/card relative w-[280px] shrink-0 snap-start sm:w-[320px]",
        className,
      )}
    >
      <div
        tabIndex={0}
        role="button"
        aria-label={`Resume ${entry.title}`}
        onClick={openDetails}
        onKeyDown={(e) => {
          if (e.key === "Enter") openDetails();
        }}
        className={cn(
          "relative aspect-video cursor-pointer overflow-hidden rounded-2xl ring-1 ring-white/8 transition duration-300",
          "group-hover/card:-translate-y-1 group-hover/card:ring-primary/50",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        )}
      >
        <Artwork
          src={entry.backdropUrl ?? entry.posterUrl}
          alt={entry.title}
          className="size-full"
          imgClassName="transition-transform duration-500 group-hover/card:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
        <div className="absolute inset-0 flex items-center justify-center opacity-0 transition group-focus-within/card:opacity-100 group-hover/card:opacity-100">
          <span className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
            <Play className="size-4 fill-current" /> Resume
          </span>
        </div>
        <button
          type="button"
          aria-label={
            removeLabel ?? `Remove ${entry.title} from Continue Watching`
          }
          onClick={(e) => {
            e.stopPropagation();
            if (onRemove) onRemove();
            else remove(entry.id);
          }}
          className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-black/60 text-white opacity-0 backdrop-blur transition hover:bg-black/80 focus-visible:opacity-100 group-hover/card:opacity-100"
        >
          <X className="size-4" />
        </button>
        <div className="absolute inset-x-0 bottom-0 h-1 bg-white/15">
          <div
            className="h-full bg-gradient-to-r from-primary to-cyan-400"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
      <div className="mt-2.5 px-0.5">
        <h3 className="truncate text-sm font-semibold">{entry.title}</h3>
        <p className="truncate text-xs text-muted-foreground">
          {entry.episodeLabel ? `${entry.episodeLabel} · ` : ""}
          {percent}% watched
        </p>
      </div>
    </article>
  );
}
