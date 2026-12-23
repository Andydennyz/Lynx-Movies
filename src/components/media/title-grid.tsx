import { Skeleton } from "@/components/ui/skeleton.tsx";
import type { ContentSummary } from "@/services/api/types.ts";
import ContentCard from "./content-card.tsx";

const GRID_CLASS =
  "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:gap-x-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6";

/** Responsive poster grid used by Explore, category pages and Recently Added. */
export function TitleGrid({ items }: { items: ContentSummary[] }) {
  return (
    <div className={GRID_CLASS}>
      {items.map((item) => (
        <ContentCard key={item.id} item={item} className="w-full" />
      ))}
    </div>
  );
}

/** Skeleton with the same geometry as the final grid, to avoid layout shift. */
export function TitleGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className={GRID_CLASS} aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="space-y-2.5">
          <Skeleton className="aspect-[2/3] w-full rounded-2xl" />
          <Skeleton className="h-3.5 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}
