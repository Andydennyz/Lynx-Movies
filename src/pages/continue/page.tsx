import { PlayCircle } from "lucide-react";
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
import ContinueCard from "@/components/media/continue-card.tsx";
import { useLibraryStore } from "@/stores/library-store.ts";

export default function ContinuePage() {
  const entries = useLibraryStore((state) => state.continueWatching);
  const sortedEntries = [...entries].sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
  );

  return (
    <div className="mx-auto max-w-[1800px] space-y-6 px-4 py-8 md:px-8">
      <header className="space-y-1.5">
        <div className="flex items-center gap-2 text-primary">
          <PlayCircle className="size-5" />
          <span className="text-sm font-medium">
            Pick up where you left off
          </span>
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
          Continue Watching
        </h1>
        <p className="text-muted-foreground">
          {entries.length === 0
            ? "Your in-progress titles will show up here."
            : `${entries.length} ${entries.length === 1 ? "title" : "titles"} in progress.`}
        </p>
      </header>

      {sortedEntries.length === 0 ? (
        <Empty className="min-h-72 rounded-2xl bg-card/40 ring-1 ring-white/8">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PlayCircle />
            </EmptyMedia>
            <EmptyTitle>Nothing to continue yet</EmptyTitle>
            <EmptyDescription>
              Start watching a movie or episode. Your progress will be saved
              here so you can resume later.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild>
              <Link to="/explore">Explore titles</Link>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {sortedEntries.map((entry) => (
            <ContinueCard key={entry.id} entry={entry} className="w-full" />
          ))}
        </div>
      )}
    </div>
  );
}
