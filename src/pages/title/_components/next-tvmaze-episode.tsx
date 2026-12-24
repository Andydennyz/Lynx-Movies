import { CalendarDays, ExternalLink, RefreshCw, Tv } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { getErrorMessage } from "@/services/api/client.ts";
import type { ContentDetails } from "@/services/api/types.ts";
import { useTvmazeNextEpisode } from "@/hooks/use-tvmaze-next-episode.ts";

function formatAirDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function NextTvmazeEpisode({ item }: { item: ContentDetails }) {
  const { data, isPending, isError, error, refetch } =
    useTvmazeNextEpisode(item);
  if (!item.imdbId || (item.type !== "series" && item.format !== "series")) {
    return null;
  }

  return (
    <section
      className="rounded-2xl bg-card/40 p-4 ring-1 ring-white/8"
      aria-label="Next episode"
    >
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-primary/15 p-2 text-primary">
          <CalendarDays className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">Next episode</h3>
          <p className="text-xs text-muted-foreground">
            Episode schedule by{" "}
            <a
              href="https://www.tvmaze.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2"
            >
              TVmaze
            </a>
          </p>

          {isPending && (
            <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
              <Spinner /> Checking schedule
            </div>
          )}

          {isError && (
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {getErrorMessage(error)}
              </p>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => void refetch()}
              >
                <RefreshCw className="size-3.5" /> Retry
              </Button>
            </div>
          )}

          {!isPending && !isError && data && (
            <a
              href={data.tvmazeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-center justify-between gap-3"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">
                  S{data.season} E{data.number}: {data.name}
                </span>
                <span className="text-sm text-muted-foreground">
                  {formatAirDate(data.airDate)}
                </span>
              </span>
              <ExternalLink className="size-4 shrink-0 text-muted-foreground" />
            </a>
          )}

          {!isPending && !isError && !data && (
            <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
              <Tv className="size-4" /> No upcoming episode is listed.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
