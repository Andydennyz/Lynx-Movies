import { Bookmark, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button.tsx";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty.tsx";
import ContentCard from "@/components/media/content-card.tsx";
import type { ContentType } from "@/services/api/types.ts";
import { useLibraryStore } from "@/stores/library-store.ts";
import {
  filterWatchlist,
  type WatchlistTypeFilter,
} from "./_lib/filter-watchlist.ts";

const TYPE_FILTERS: { value: WatchlistTypeFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "movie", label: "Movies" },
  { value: "series", label: "TV Series" },
  { value: "anime", label: "Anime" },
];

const TYPE_LABELS: Record<ContentType, string> = {
  movie: "movies",
  series: "series",
  anime: "anime titles",
};

export default function WatchlistPage() {
  const watchlist = useLibraryStore((state) => state.watchlist);
  const [type, setType] = useState<WatchlistTypeFilter>("all");
  const [query, setQuery] = useState("");

  const filteredItems = useMemo(() => {
    return [...filterWatchlist(watchlist, type, query)].sort(
      (a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt),
    );
  }, [watchlist, type, query]);
  const counts = useMemo(
    () => ({
      all: watchlist.length,
      movie: watchlist.filter((item) => item.type === "movie").length,
      series: watchlist.filter((item) => item.type === "series").length,
      anime: watchlist.filter((item) => item.type === "anime").length,
    }),
    [watchlist],
  );

  return (
    <div className="mx-auto max-w-[1800px] space-y-6 px-4 py-8 md:px-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-primary">
            <Bookmark className="size-5" />
            <span className="text-sm font-medium">Your saved collection</span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
            My Watchlist
          </h1>
          <p className="text-muted-foreground">
            {watchlist.length === 0
              ? "Save titles you want to watch later."
              : `${watchlist.length} ${watchlist.length === 1 ? "title" : "titles"} saved for later.`}
          </p>
        </div>
        {watchlist.length > 0 && (
          <label className="relative block w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              aria-label="Search watchlist"
              placeholder="Search your watchlist"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-10 w-full rounded-xl bg-card/60 pl-9 pr-9 text-sm ring-1 ring-white/10 outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear watchlist search"
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-white/10 hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </label>
        )}
      </header>

      {watchlist.length === 0 ? (
        <Empty className="min-h-72 rounded-2xl bg-card/40 ring-1 ring-white/8">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Bookmark />
            </EmptyMedia>
            <EmptyTitle>Your watchlist is empty</EmptyTitle>
            <EmptyDescription>
              Browse movies, series, and anime, then use the bookmark button to
              keep them here.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild>
              <Link to="/explore">Explore titles</Link>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          <nav
            aria-label="Filter watchlist by type"
            className="flex flex-wrap gap-2"
          >
            {TYPE_FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                aria-pressed={type === filter.value}
                onClick={() => setType(filter.value)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  type === filter.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-card/60 text-muted-foreground ring-1 ring-white/10 hover:text-foreground"
                }`}
              >
                {filter.label}
                <span className="ml-2 text-xs opacity-70">
                  {counts[filter.value]}
                </span>
              </button>
            ))}
          </nav>

          {filteredItems.length === 0 ? (
            <Empty className="min-h-64 rounded-2xl bg-card/40 ring-1 ring-white/8">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Search />
                </EmptyMedia>
                <EmptyTitle>No matching titles</EmptyTitle>
                <EmptyDescription>
                  No {type === "all" ? "titles" : TYPE_LABELS[type]} match your
                  search.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setType("all");
                    setQuery("");
                  }}
                >
                  Clear filters
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <>
              <p className="text-sm text-muted-foreground" aria-live="polite">
                Showing {filteredItems.length} of {watchlist.length} saved{" "}
                {watchlist.length === 1 ? "title" : "titles"}
              </p>
              <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:gap-x-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                {filteredItems.map((item) => (
                  <ContentCard
                    key={item.id}
                    item={{ ...item, genres: [] }}
                    className="w-full"
                  />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
