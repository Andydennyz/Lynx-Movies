import { Skeleton } from "@/components/ui/skeleton.tsx";
import { CarouselSkeleton } from "@/components/media/carousel-section.tsx";

/** Matches the final hero + body geometry to avoid layout shift. */
export default function DetailsSkeleton() {
  return (
    <div aria-hidden>
      <div className="relative h-[62vh] min-h-[440px] w-full overflow-hidden">
        <Skeleton className="absolute inset-0 rounded-none" />
        <div className="absolute bottom-10 left-4 flex w-full max-w-3xl gap-6 md:left-8">
          <Skeleton className="hidden aspect-[2/3] w-44 shrink-0 rounded-2xl md:block" />
          <div className="w-full space-y-4">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-16 w-full max-w-xl" />
            <Skeleton className="h-11 w-72" />
          </div>
        </div>
      </div>
      <div className="space-y-10 py-10">
        <div className="space-y-3 px-4 md:px-8">
          <Skeleton className="h-7 w-40" />
          <div className="grid gap-2 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-[78px] rounded-xl" />
            ))}
          </div>
        </div>
        <CarouselSkeleton />
      </div>
    </div>
  );
}
