import { Layers } from "lucide-react";
import { Link } from "react-router-dom";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { useGenres } from "@/hooks/use-collection.ts";
import { getErrorMessage } from "@/services/api/client.ts";
import { Button } from "@/components/ui/button.tsx";

export default function GenresPage() {
  const { data, isPending, isError, error, refetch } = useGenres();

  return (
    <div className="mx-auto max-w-[1800px] space-y-6 px-4 py-8 md:px-8">
      <header className="space-y-1.5">
        <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">Genres</h1>
        <p className="text-muted-foreground">Pick a genre to see matching titles in Explore.</p>
      </header>

      {isPending ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-card/60 p-4 ring-1 ring-white/8">
          <p className="text-sm text-muted-foreground">{getErrorMessage(error)}</p>
          <Button size="sm" variant="secondary" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      ) : data.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Layers />
            </EmptyMedia>
            <EmptyTitle>No genres available</EmptyTitle>
            <EmptyDescription>The data source did not provide a genre list.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {data.map((genre) => (
            <Link
              key={genre}
              to={`/explore?genres=${encodeURIComponent(genre)}`}
              className="group relative flex h-24 items-end overflow-hidden rounded-2xl bg-gradient-to-br from-primary/25 via-card to-card p-4 ring-1 ring-white/8 transition hover:-translate-y-0.5 hover:ring-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Layers className="absolute right-3 top-3 size-5 text-primary/50 transition group-hover:text-primary" />
              <span className="font-display text-base font-semibold">{genre}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
