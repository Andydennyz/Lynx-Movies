import { History } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button.tsx";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog.tsx";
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

export default function HistoryPage() {
  const entries = useLibraryStore((state) => state.watchHistory);
  const removeWatchHistory = useLibraryStore(
    (state) => state.removeWatchHistory,
  );
  const clearWatchHistory = useLibraryStore((state) => state.clearWatchHistory);
  const sortedEntries = [...entries].sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
  );

  return (
    <div className="mx-auto max-w-[1800px] space-y-6 px-4 py-8 md:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-primary">
            <History className="size-5" />
            <span className="text-sm font-medium">Your recent activity</span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
            Watch History
          </h1>
          <p className="text-muted-foreground">
            {entries.length === 0
              ? "Titles you watch will be saved here."
              : `${entries.length} ${entries.length === 1 ? "title" : "titles"} watched, most recent first.`}
          </p>
        </div>
        {entries.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="self-start sm:self-auto">
                Clear history
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear watch history?</AlertDialogTitle>
                <AlertDialogDescription>
                  This removes all titles from Watch History. Your Continue
                  Watching progress will remain.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={clearWatchHistory}>
                  Clear history
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </header>

      {sortedEntries.length === 0 ? (
        <Empty className="min-h-72 rounded-2xl bg-card/40 ring-1 ring-white/8">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <History />
            </EmptyMedia>
            <EmptyTitle>Your watch history is empty</EmptyTitle>
            <EmptyDescription>
              Start watching a movie or episode and it will appear here.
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
            <ContinueCard
              key={entry.id}
              entry={entry}
              className="w-full"
              onRemove={() => removeWatchHistory(entry.id)}
              removeLabel={`Remove ${entry.title} from Watch History`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
