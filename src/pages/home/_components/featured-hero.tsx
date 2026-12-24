import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, Info, Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import Artwork from "@/components/media/artwork.tsx";
import { RatingBadge, TypeBadge } from "@/components/media/badges.tsx";
import { formatRuntime } from "@/components/media/format.ts";
import { prefetchTitleDetails } from "@/hooks/use-title-details.ts";
import { useCollection } from "@/hooks/use-collection.ts";
import { titlePath } from "@/lib/routes.ts";
import { preloadRoute } from "@/lib/route-preload.ts";
import { cn } from "@/lib/utils.ts";
import type { ContentSummary } from "@/services/api/types.ts";
import { useIsInWatchlist, useLibraryStore } from "@/stores/library-store.ts";
import { usePreferencesStore } from "@/stores/preferences-store.ts";

const ROTATE_MS = 8000;

function HeroSkeleton() {
  return (
    <div className="relative h-[68vh] min-h-[460px] w-full overflow-hidden" aria-hidden>
      <Skeleton className="absolute inset-0 rounded-none" />
      <div className="absolute bottom-16 left-4 max-w-xl space-y-4 md:left-8">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-12 w-80 max-w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-11 w-56" />
      </div>
    </div>
  );
}

function HeroMeta({ item }: { item: ContentSummary }) {
  const bits = [
    item.year,
    item.runtimeMinutes ? formatRuntime(item.runtimeMinutes) : undefined,
    item.seasons ? `${item.seasons} season${item.seasons > 1 ? "s" : ""}` : undefined,
    item.episodes && !item.seasons ? `${item.episodes} episodes` : undefined,
  ].filter(Boolean);

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-white/80">
      <TypeBadge type={item.type} />
      <RatingBadge rating={item.rating} />
      {bits.map((b) => (
        <span key={String(b)}>{b}</span>
      ))}
    </div>
  );
}

function HeroSlide({ item }: { item: ContentSummary }) {
  const navigate = useNavigate();
  const inWatchlist = useIsInWatchlist(item.id);
  const toggleWatchlist = useLibraryStore((s) => s.toggleWatchlist);
  const detailsPath = titlePath(item.id);
  const preloadDetailsPage = () => preloadRoute(detailsPath);
  const openDetails = () => {
    preloadDetailsPage();
    prefetchTitleDetails(item.id);
    navigate(detailsPath);
  };

  return (
    <div className="absolute bottom-0 left-0 w-full px-4 pb-16 md:px-8 md:pb-20">
      <div className="max-w-2xl space-y-4">
        <HeroMeta item={item} />
        <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-balance text-white md:text-6xl">
          {item.title}
        </h1>
        <div className="flex flex-wrap gap-2">
          {item.genres.map((g) => (
            <span
              key={g}
              className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/85 ring-1 ring-white/10 backdrop-blur"
            >
              {g}
            </span>
          ))}
        </div>
        {item.overview && (
          <p className="line-clamp-3 max-w-xl text-sm leading-relaxed text-white/75 md:text-base">
            {item.overview}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button
            size="lg"
            className="gap-2 rounded-xl px-6"
            onPointerEnter={preloadDetailsPage}
            onPointerDown={preloadDetailsPage}
            onFocus={preloadDetailsPage}
            onClick={openDetails}
          >
            <Play className="size-4 fill-current" /> View Title
          </Button>
          <Button
            size="lg"
            variant="secondary"
            className="gap-2 rounded-xl bg-white/12 px-6 text-white backdrop-blur hover:bg-white/20"
            onPointerEnter={preloadDetailsPage}
            onPointerDown={preloadDetailsPage}
            onFocus={preloadDetailsPage}
            onClick={openDetails}
          >
            <Info className="size-4" /> View Details
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className={cn(
              "size-11 rounded-xl bg-white/12 text-white backdrop-blur hover:bg-white/20",
              inWatchlist && "bg-primary hover:bg-primary",
            )}
            aria-label={inWatchlist ? "Remove from watchlist" : "Add to watchlist"}
            onClick={() => {
              toggleWatchlist(item);
              toast(inWatchlist ? "Removed from watchlist" : "Added to watchlist");
            }}
          >
            {inWatchlist ? <BookmarkCheck className="size-5" /> : <Bookmark className="size-5" />}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function FeaturedHero() {
  const { data, isPending, isError, refetch } = useCollection("featured");
  const autoplay = usePreferencesStore((s) => s.heroAutoplay);
  const setAutoplay = usePreferencesStore((s) => s.setHeroAutoplay);
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const items = data ?? [];
  const count = items.length;
  const canRotate = count > 1 && autoplay && !paused;

  useEffect(() => {
    if (!canRotate) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), ROTATE_MS);
    return () => clearInterval(timer);
  }, [canRotate, count, index]);

  if (isPending) return <HeroSkeleton />;

  if (isError || count === 0) {
    return (
      <div className="flex h-[40vh] min-h-[280px] flex-col items-center justify-center gap-3 px-4 text-center">
        <p className="font-display text-xl font-semibold">
          {isError ? "Featured titles could not be loaded" : "No featured titles yet"}
        </p>
        {isError && (
          <Button onClick={() => refetch()} variant="secondary">
            Try again
          </Button>
        )}
      </div>
    );
  }

  const current = items[index % count];
  const go = (dir: 1 | -1) => setIndex((i) => (i + dir + count) % count);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured titles"
      className="relative h-[68vh] min-h-[480px] w-full overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence mode="sync">
        <motion.div
          key={current.id}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: reduceMotion ? 1 : 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.9, ease: "easeOut" }}
        >
          <Artwork
            src={current.backdropUrl ?? current.posterUrl}
            alt=""
            eager
            className="size-full"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/55 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-background/30" />
          <div className="absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_20%,rgba(139,92,246,0.22),transparent)]" />
          <motion.div
            key={`${current.id}-text`}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.7, delay: 0.15, ease: "easeOut" }}
            className="absolute inset-0"
          >
            <HeroSlide item={current} />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {count > 1 && (
        <div className="absolute bottom-6 right-4 z-10 flex items-center gap-3 md:bottom-8 md:right-8">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose featured title">
            {items.map((it, i) => (
              <button
                key={it.id}
                type="button"
                role="tab"
                aria-selected={i === index % count}
                aria-label={`Show ${it.title}`}
                onClick={() => setIndex(i)}
                className="group flex h-6 items-center"
              >
                <span
                  className={cn(
                    "h-1 rounded-full transition-all",
                    i === index % count ? "w-8 bg-primary" : "w-3 bg-white/30 group-hover:bg-white/60",
                  )}
                />
              </button>
            ))}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-full bg-black/30 text-white backdrop-blur hover:bg-black/50"
            aria-label={autoplay ? "Pause automatic rotation" : "Resume automatic rotation"}
            onClick={() => setAutoplay(!autoplay)}
          >
            {autoplay ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="hidden size-8 rounded-full bg-black/30 text-white backdrop-blur hover:bg-black/50 sm:inline-flex"
            aria-label="Previous featured title"
            onClick={() => go(-1)}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="hidden size-8 rounded-full bg-black/30 text-white backdrop-blur hover:bg-black/50 sm:inline-flex"
            aria-label="Next featured title"
            onClick={() => go(1)}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      )}
    </section>
  );
}
