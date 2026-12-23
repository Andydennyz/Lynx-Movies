import { ChevronDown, Tv } from "lucide-react";
import { useState } from "react";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import Artwork from "@/components/media/artwork.tsx";
import { formatRuntime } from "@/components/media/format.ts";
import { cn } from "@/lib/utils.ts";
import type { Season } from "@/services/api/types.ts";
import type { EpisodeSelection } from "@/hooks/use-episode-selection.ts";

type Props = {
  seasons: Season[];
  selection: EpisodeSelection | null;
  onSelect: (season: number, episode: number) => void;
  fallbackImage?: string;
  /** Total episodes the summary claims, shown when no episode list was supplied. */
  declaredEpisodes?: number;
};

const COLLAPSED_COUNT = 12;

const formatAirDate = (iso: string): string | null => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
};

/** Season dropdown + episode list. Honest empty state when the source has no episodes. */
export default function EpisodeSelector({
  seasons,
  selection,
  onSelect,
  fallbackImage,
  declaredEpisodes,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const playable = seasons.filter((s) => s.episodes.length > 0);

  if (!selection) {
    return (
      <Empty className="rounded-2xl bg-card/50 ring-1 ring-white/8">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Tv />
          </EmptyMedia>
          <EmptyTitle>No episode list available</EmptyTitle>
          <EmptyDescription>
            {declaredEpisodes
              ? `This title lists ${declaredEpisodes} episodes, but the data source did not provide an episode guide.`
              : "The data source did not provide an episode guide for this title."}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const { season, episode } = selection;
  const shown = expanded ? season.episodes : season.episodes.slice(0, COLLAPSED_COUNT);
  const hidden = season.episodes.length - shown.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold tracking-tight md:text-2xl">Episodes</h2>
        <Select
          value={String(season.number)}
          onValueChange={(value) => {
            const next = playable.find((s) => s.number === Number(value));
            if (next) {
              onSelect(next.number, next.episodes[0].number);
              setExpanded(false);
            }
          }}
        >
          <SelectTrigger className="w-44 rounded-xl" aria-label="Choose season">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {playable.map((s) => (
              <SelectItem key={s.number} value={String(s.number)}>
                {s.title ?? `Season ${s.number}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <ul className="grid gap-2 md:grid-cols-2" aria-label={`Season ${season.number} episodes`}>
        {shown.map((ep) => {
          const active = ep.number === episode.number;
          const airDate = ep.airDate ? formatAirDate(ep.airDate) : null;
          const meta = [ep.runtimeMinutes ? formatRuntime(ep.runtimeMinutes) : null, airDate]
            .filter(Boolean)
            .join(" · ");
          return (
            <li key={ep.id}>
              <button
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => onSelect(season.number, ep.number)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-3 rounded-xl bg-card/60 p-2.5 text-left ring-1 ring-white/8 transition hover:bg-card hover:ring-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active && "bg-primary/15 ring-primary/70 hover:bg-primary/20",
                )}
              >
                <Artwork
                  src={ep.thumbnailUrl ?? fallbackImage}
                  alt=""
                  className="aspect-video w-28 shrink-0 rounded-lg sm:w-32"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    <span className="text-muted-foreground">{ep.number}.</span>{" "}
                    {ep.title ?? `Episode ${ep.number}`}
                  </p>
                  {meta && <p className="text-xs text-muted-foreground">{meta}</p>}
                  {ep.overview && (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{ep.overview}</p>
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="flex cursor-pointer items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ChevronDown className="size-4" /> Show {hidden} more episode{hidden > 1 ? "s" : ""}
        </button>
      )}
    </div>
  );
}
