import CarouselSection from "@/components/media/carousel-section.tsx";
import ContinueCard from "@/components/media/continue-card.tsx";
import { useLibraryStore } from "@/stores/library-store.ts";

/** Hidden until the user has started something (progress is saved locally). */
export default function ContinueWatchingRow() {
  const entries = useLibraryStore((s) => s.continueWatching);
  if (entries.length === 0) return null;

  return (
    <CarouselSection title="Continue Watching" subtitle="Pick up right where you left off">
      {entries.map((entry) => (
        <ContinueCard key={entry.id} entry={entry} />
      ))}
    </CarouselSection>
  );
}

