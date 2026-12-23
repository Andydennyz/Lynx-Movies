import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { useGenres } from "@/hooks/use-collection.ts";

/** Genre chips - uses the genres supplied by the active provider. */
export default function GenreChips() {
  const { data, isPending, isError } = useGenres();

  if (isError || (data && data.length === 0)) return null;

  return (
    <section className="space-y-4 px-4 md:px-8" aria-label="Browse by genre">
      <div>
        <h2 className="font-display text-xl font-semibold tracking-tight md:text-2xl">
          Explore by genre
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">Find your next obsession</p>
      </div>
      <div className="flex flex-wrap gap-2.5">
        {isPending
          ? Array.from({ length: 10 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-28 rounded-xl" />
            ))
          : data.map((genre) => (
              <Link
                key={genre}
                to={`/explore?genres=${encodeURIComponent(genre)}`}
                className="rounded-xl bg-card px-4 py-2.5 text-sm font-medium ring-1 ring-white/8 transition hover:-translate-y-0.5 hover:bg-accent hover:ring-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {genre}
              </Link>
            ))}
      </div>
    </section>
  );
}
