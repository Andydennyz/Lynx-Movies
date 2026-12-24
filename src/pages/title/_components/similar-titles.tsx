import CarouselSection, { CarouselSkeleton } from "@/components/media/carousel-section.tsx";
import ContentCard from "@/components/media/content-card.tsx";
import { Button } from "@/components/ui/button.tsx";
import { useSimilarTitles } from "@/hooks/use-title-details.ts";
import { getErrorMessage } from "@/services/api/client.ts";
import type { ContentSummary } from "@/services/api/types.ts";

/** "More like this" row. Hidden entirely when there is nothing related to show. */
export default function SimilarTitles({ item }: { item: ContentSummary }) {
  const { data, isPending, isError, error, refetch } = useSimilarTitles(item);

  if (isPending) {
    return (
      <CarouselSection title="More like this">
        <CarouselSkeleton />
      </CarouselSection>
    );
  }

  if (isError) {
    return (
      <section className="px-4 md:px-8" aria-label="More like this">
        <h2 className="font-display text-xl font-semibold md:text-2xl">More like this</h2>
        <div className="mt-3 flex items-center justify-between gap-4 rounded-2xl bg-card/60 p-4 ring-1 ring-white/8">
          <p className="text-sm text-muted-foreground">{getErrorMessage(error)}</p>
          <Button size="sm" variant="secondary" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      </section>
    );
  }

  if (data.length === 0) return null;

  return (
    <CarouselSection
      title="More like this"
      subtitle="TasteDive recommendations"
    >
      {data.map((similar) => (
        <ContentCard key={similar.id} item={similar} />
      ))}
    </CarouselSection>
  );
}
