import { RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import CarouselSection, { CarouselSkeleton } from "@/components/media/carousel-section.tsx";
import ContentCard from "@/components/media/content-card.tsx";
import { Button } from "@/components/ui/button.tsx";
import { useCollection } from "@/hooks/use-collection.ts";
import { getErrorMessage } from "@/services/api/client.ts";
import type { CollectionKey } from "@/services/api/types.ts";
import { isCollectionSupported } from "@/hooks/use-collection.ts";

/** Where each row's "View all" leads. */
const VIEW_ALL_ROUTES: Record<CollectionKey, string> = {
  featured: "/explore",
  trending: "/explore?sort=rating",
  "popular-movies": "/movies?sort=rating",
  "popular-series": "/series?sort=rating",
  "anime-popular": "/anime?sort=rating",
  "anime-updated": "/anime?sort=newest",
  "anime-ongoing": "/anime?status=ongoing",
  "anime-movies": "/anime",
  "anime-series": "/anime",
  "recently-added": "/recent",
};

type Props = {
  collection: CollectionKey;
  title: string;
  subtitle?: string;
  accent?: "default" | "anime";
  variant?: "poster" | "landscape";
};

/** A home-page row backed by one provider collection. Hidden if unsupported. */
export default function CollectionRow({
  collection,
  title,
  subtitle,
  accent,
  variant = "poster",
}: Props) {
  const supported = isCollectionSupported(collection);
  const [nearViewport, setNearViewport] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const loadImmediately = typeof IntersectionObserver === "undefined";
  const { data, isPending, isError, error, refetch } = useCollection(
    collection,
    nearViewport || loadImmediately,
  );

  useEffect(() => {
    const element = sectionRef.current;
    if (!supported || nearViewport || !element || loadImmediately) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "700px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [loadImmediately, nearViewport, supported]);

  if (!supported) return null;

  if (isPending) {
    return (
      <div ref={sectionRef}>
        <CarouselSection title={title} subtitle={subtitle} accent={accent}>
          <CarouselSkeleton landscape={variant === "landscape"} />
        </CarouselSection>
      </div>
    );
  }

  if (isError) {
    return (
      <div ref={sectionRef}>
        <section className="px-4 md:px-8" aria-label={title}>
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <div className="mt-3 flex items-center justify-between gap-4 rounded-2xl bg-card/60 p-4 ring-1 ring-white/8">
            <p className="text-sm text-muted-foreground">{getErrorMessage(error)}</p>
            <Button size="sm" variant="secondary" onClick={() => refetch()} className="gap-2">
              <RefreshCw className="size-3.5" /> Retry
            </Button>
          </div>
        </section>
      </div>
    );
  }

  if (data.length === 0) return null;

  return (
    <div ref={sectionRef}>
      <CarouselSection
        title={title}
        subtitle={subtitle}
        accent={accent}
        onViewAll={() => navigate(VIEW_ALL_ROUTES[collection])}
      >
        {data.map((item) => (
          <ContentCard key={item.id} item={item} variant={variant} />
        ))}
      </CarouselSection>
    </div>
  );
}

