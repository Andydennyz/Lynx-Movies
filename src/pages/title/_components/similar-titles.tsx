import { TitleGrid, TitleGridSkeleton } from "@/components/media/title-grid.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { useLoadMoreSentinel } from "@/hooks/use-load-more-sentinel.ts";
import { useSimilarTitles } from "@/hooks/use-title-details.ts";
import { getErrorMessage } from "@/services/api/client.ts";
import type { ContentSummary } from "@/services/api/types.ts";

/** "More like this" grid. Hidden entirely when there is nothing related to show. */
export default function SimilarTitles({ item }: { item: ContentSummary }) {
  const query = useSimilarTitles(item);
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = query;
  const sentinelRef = useLoadMoreSentinel(
    () => void fetchNextPage(),
    Boolean(hasNextPage) && !isFetchingNextPage && !isFetchNextPageError,
  );
  const seen = new Set<string>();
  const similar = (data?.pages.flatMap((page) => page.items) ?? []).filter(
    (title) => {
      if (seen.has(title.id)) return false;
      seen.add(title.id);
      return true;
    },
  );

  if (isPending) {
    return (
      <section className="space-y-4 px-4 md:px-8" aria-label="More like this">
        <div>
          <h2 className="font-display text-xl font-semibold md:text-2xl">
            More like this
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Recommended titles
          </p>
        </div>
        <TitleGridSkeleton count={6} />
      </section>
    );
  }

  if (isError && !data) {
    return (
      <section className="space-y-4 px-4 md:px-8" aria-label="More like this">
        <div>
          <h2 className="font-display text-xl font-semibold md:text-2xl">
            More like this
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Recommended titles
          </p>
        </div>
        <div className="mt-3 flex items-center justify-between gap-4 rounded-2xl bg-card/60 p-4 ring-1 ring-white/8">
          <p className="text-sm text-muted-foreground">
            {getErrorMessage(error)}
          </p>
          <Button size="sm" variant="secondary" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      </section>
    );
  }

  if (similar.length === 0) return null;

  return (
    <section className="space-y-4 px-4 md:px-8" aria-label="More like this">
      <div>
        <h2 className="font-display text-xl font-semibold md:text-2xl">
          More like this
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Recommended titles
        </p>
      </div>
      <TitleGrid items={similar} />

      {hasNextPage && !isFetchNextPageError && (
        <div
          ref={sentinelRef}
          className="flex h-12 items-center justify-center"
          aria-live="polite"
        >
          {isFetchingNextPage && <Spinner />}
        </div>
      )}

      {isFetchNextPageError && (
        <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
          <p>Could not load more recommendations.</p>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void fetchNextPage()}
          >
            Try again
          </Button>
        </div>
      )}
      {!hasNextPage && (
        <p className="text-center text-sm text-muted-foreground">
          {similar.length} title{similar.length === 1 ? "" : "s"} - you have
          reached the end.
        </p>
      )}
    </section>
  );
}
