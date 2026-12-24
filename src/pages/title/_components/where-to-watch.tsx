import { ExternalLink, Film, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import type { ContentSummary } from "@/services/api/types.ts";
import { getErrorMessage } from "@/services/api/client.ts";
import { useWatchAvailability } from "@/hooks/use-watch-availability.ts";
import type { WatchOption } from "@/services/watchmode.ts";

const TYPE_LABELS: Record<WatchOption["type"], string> = {
  sub: "Subscription",
  rent: "Rent",
  buy: "Buy",
  free: "Free",
  tve: "TV provider",
};

export default function WhereToWatch({ item }: { item: ContentSummary }) {
  const {
    data = [],
    isPending,
    isError,
    error,
    refetch,
  } = useWatchAvailability(item);

  return (
    <section
      className="space-y-4 px-4 md:px-8"
      aria-labelledby="where-to-watch-title"
    >
      <div>
        <h2
          id="where-to-watch-title"
          className="font-display text-xl font-semibold md:text-2xl"
        >
          Where to watch
        </h2>
        <p className="text-sm text-muted-foreground">
          US streaming availability · Provided by Watchmode
        </p>
      </div>

      {isPending && (
        <div
          className="flex h-16 items-center justify-center"
          aria-label="Loading availability"
        >
          <Spinner />
        </div>
      )}

      {isError && (
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-card/60 p-4 ring-1 ring-white/8">
          <p className="text-sm text-muted-foreground">
            {getErrorMessage(error)}
          </p>
          <Button size="sm" variant="secondary" onClick={() => void refetch()}>
            <RefreshCw className="size-3.5" /> Retry
          </Button>
        </div>
      )}

      {!isPending && !isError && data.length === 0 && (
        <div className="flex items-center gap-3 rounded-2xl bg-card/40 p-4 text-sm text-muted-foreground ring-1 ring-white/8">
          <Film className="size-4 shrink-0" />
          No US streaming options were found for this title.
        </div>
      )}

      {!isPending && !isError && data.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((option) => (
            <li key={option.id}>
              <a
                href={option.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-full items-center justify-between gap-3 rounded-xl bg-card/60 p-4 ring-1 ring-white/8 transition hover:bg-card"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">
                    {option.name}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {TYPE_LABELS[option.type]}
                    {option.format ? ` · ${option.format}` : ""}
                  </span>
                </span>
                <ExternalLink className="size-4 shrink-0 text-muted-foreground" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
