import CarouselSection, {
  CarouselSkeleton,
} from "@/components/media/carousel-section.tsx";
import ContentCard from "@/components/media/content-card.tsx";
import { Button } from "@/components/ui/button.tsx";
import { useSimilarTitles } from "@/hooks/use-title-details.ts";
import { getErrorMessage } from "@/services/api/client.ts";
import type { ContentSummary } from "@/services/api/types.ts";

/** "More like this" row. Hidden entirely when there is nothing related to show. */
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
      <CarouselSection title="More like this">
        <CarouselSkeleton />
      </CarouselSection>
    );
  }

  if (isError && !data) {
    return (
      <section className="px-4 md:px-8" aria-label="More like this">
        <h2 className="font-display text-xl font-semibold md:text-2xl">
          More like this
        </h2>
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
    <CarouselSection
      title="More like this"
      subtitle="Recommended titles"
      onReachEnd={() => {
        if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
      }}
    >
      {similar.map((title) => (
        <ContentCard key={title.id} item={title} />
      ))}
      {isFetchingNextPage && (
        <div
          className="flex w-[140px] shrink-0 items-center justify-center text-sm text-muted-foreground sm:w-[168px] lg:w-[184px]"
          role="status"
        >
          Loading more…
        </div>
      )}
      {hasNextPage && !isFetchingNextPage && !isFetchNextPageError && (
        <div className="flex w-[180px] shrink-0 items-center justify-center">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void fetchNextPage()}
          >
            Load more
          </Button>
        </div>
      )}
      {isFetchNextPageError && (
        <div className="flex w-[180px] shrink-0 items-center justify-center">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void fetchNextPage()}
          >
            Retry loading more
          </Button>
        </div>
      )}
    </CarouselSection>
  );
}
