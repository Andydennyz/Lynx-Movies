import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { cn } from "@/lib/utils.ts";

type Props = {
  title: string;
  subtitle?: string;
  accent?: "default" | "anime";
  onViewAll?: () => void;
  onReachEnd?: () => void;
  children: React.ReactNode;
};

/** Titled horizontal scroller with arrow controls. */
export default function CarouselSection({
  title,
  subtitle,
  accent = "default",
  onViewAll,
  onReachEnd,
  children,
}: Props) {
  const scroller = useRef<HTMLDivElement>(null);

  const scrollBy = (direction: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: "smooth" });
  };

  return (
    <section className="space-y-4" aria-label={title}>
      <div className="flex items-end justify-between gap-4 px-4 md:px-8">
        <div className="min-w-0">
          <h2
            className={cn(
              "font-display text-xl font-semibold tracking-tight md:text-2xl",
              accent === "anime" &&
                "bg-gradient-to-r from-fuchsia-300 to-violet-300 bg-clip-text text-transparent",
            )}
          >
            {title}
          </h2>
          {subtitle && <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {onViewAll && (
            <Button variant="ghost" size="sm" onClick={onViewAll} className="text-muted-foreground">
              View all
            </Button>
          )}
          <Button
            variant="secondary"
            size="icon"
            className="hidden size-8 rounded-full md:inline-flex"
            aria-label={`Scroll ${title} left`}
            onClick={() => scrollBy(-1)}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="hidden size-8 rounded-full md:inline-flex"
            aria-label={`Scroll ${title} right`}
            onClick={() => scrollBy(1)}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
      <div
        ref={scroller}
        onScroll={(event) => {
          const element = event.currentTarget;
          if (
            onReachEnd &&
            element.scrollWidth - element.scrollLeft - element.clientWidth <=
              element.clientWidth * 0.5
          ) {
            onReachEnd();
          }
        }}
        className="flex snap-x gap-3 overflow-x-auto scroll-px-4 px-4 pb-3 pt-1 [scrollbar-width:none] md:gap-4 md:scroll-px-8 md:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
    </section>
  );
}

export function CarouselSkeleton({ landscape = false }: { landscape?: boolean }) {
  return (
    <div className="flex gap-3 overflow-hidden px-4 md:gap-4 md:px-8" aria-hidden>
      {Array.from({ length: 7 }).map((_, i) => (
        <div
          key={i}
          className={cn("shrink-0 space-y-2.5", landscape ? "w-[280px] sm:w-[320px]" : "w-[140px] sm:w-[168px] lg:w-[184px]")}
        >
          <Skeleton className={cn("w-full rounded-2xl", landscape ? "aspect-video" : "aspect-[2/3]")} />
          <Skeleton className="h-3.5 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}
