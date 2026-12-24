import { Bookmark, BookmarkCheck, Play } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import Artwork from "@/components/media/artwork.tsx";
import { RatingBadge, TypeBadge } from "@/components/media/badges.tsx";
import { formatRuntime } from "@/components/media/format.ts";
import { Button } from "@/components/ui/button.tsx";
import { cn } from "@/lib/utils.ts";
import type { ContentDetails } from "@/services/api/types.ts";
import { useIsInWatchlist, useLibraryStore } from "@/stores/library-store.ts";
import ShareButton from "./share-button.tsx";
import TrailerDialog from "./trailer-dialog.tsx";

type Props = {
  details: ContentDetails;
  /** Label for the play button, e.g. "Play S1 E3". */
  playLabel: string;
  playTo: string | null;
};

function getFacts(details: ContentDetails): string[] {
  const isEpisodic = details.type !== "movie" && details.format !== "movie";
  return [
    details.year ? String(details.year) : null,
    !isEpisodic && details.runtimeMinutes
      ? formatRuntime(details.runtimeMinutes)
      : null,
    isEpisodic && details.seasons
      ? `${details.seasons} season${details.seasons > 1 ? "s" : ""}`
      : null,
    isEpisodic && details.episodes ? `${details.episodes} episodes` : null,
    details.status
      ? details.status === "ongoing"
        ? "Ongoing"
        : "Completed"
      : null,
  ].filter((fact): fact is string => fact !== null);
}

/** Backdrop, poster, key facts and the primary actions. */
export default function DetailsHero({ details, playLabel, playTo }: Props) {
  const reduceMotion = useReducedMotion();
  const inWatchlist = useIsInWatchlist(details.id);
  const toggleWatchlist = useLibraryStore((s) => s.toggleWatchlist);
  const facts = getFacts(details);

  const handleWatchlist = () => {
    toggleWatchlist(details);
    toast(inWatchlist ? "Removed from watchlist" : "Added to watchlist");
  };

  return (
    <section className="relative min-h-[460px] w-full overflow-hidden">
      <Artwork
        src={details.backdropUrl ?? details.posterUrl}
        alt=""
        eager
        className="absolute inset-0 size-full"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-background/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-background/40" />
      <div className="absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_20%,rgba(139,92,246,0.22),transparent)]" />

      <motion.div
        initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.6, ease: "easeOut" }}
        className="relative flex min-h-[460px] items-end gap-8 px-4 pb-10 pt-28 md:px-8"
      >
        <Artwork
          src={details.posterUrl}
          alt={`${details.title} poster`}
          className="hidden aspect-[2/3] w-44 shrink-0 rounded-2xl shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/15 lg:block xl:w-52"
        />
        <div className="max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-white/80">
            <TypeBadge type={details.type} />
            <RatingBadge rating={details.rating} />
            {facts.map((fact) => (
              <span key={fact}>{fact}</span>
            ))}
          </div>
          <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-balance text-white md:text-6xl">
            {details.title}
          </h1>
          {details.tagline && (
            <p className="text-base italic text-white/70">{details.tagline}</p>
          )}
          {details.genres.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {details.genres.map((genre) => (
                <Link
                  key={genre}
                  to={`/explore?genres=${encodeURIComponent(genre)}`}
                  className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/85 ring-1 ring-white/10 backdrop-blur transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {genre}
                </Link>
              ))}
            </div>
          )}
          {details.overview ? (
            <p className="max-w-2xl text-sm leading-relaxed text-white/80 md:text-base">
              {details.overview}
            </p>
          ) : (
            <p className="text-sm text-white/60">
              No synopsis is available for this title.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {playTo ? (
              <Button asChild size="lg" className="gap-2 rounded-xl px-6">
                <Link to={playTo}>
                  <Play className="size-4 fill-current" /> {playLabel}
                </Link>
              </Button>
            ) : (
              <Button
                size="lg"
                className="gap-2 rounded-xl px-6"
                disabled
                title="TMDB does not provide playable streams"
              >
                <Play className="size-4 fill-current" /> Streaming unavailable
              </Button>
            )}
            <TrailerDialog
              title={details.title}
              trailerUrl={details.trailerUrl}
            />
            <Button
              size="lg"
              variant="secondary"
              className={cn(
                "gap-2 rounded-xl bg-white/12 px-5 text-white backdrop-blur hover:bg-white/20",
                inWatchlist && "bg-primary hover:bg-primary",
              )}
              aria-pressed={inWatchlist}
              onClick={handleWatchlist}
            >
              {inWatchlist ? (
                <BookmarkCheck className="size-4" />
              ) : (
                <Bookmark className="size-4" />
              )}
              {inWatchlist ? "In watchlist" : "Watchlist"}
            </Button>
            <ShareButton title={details.title} />
          </div>
        </div>
      </motion.div>
    </section>
  );
}
