import { Database, Film, RefreshCw, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty.tsx";
import {
  ErrorState,
  ErrorStateContent,
  ErrorStateDescription,
  ErrorStateHeader,
  ErrorStateMedia,
  ErrorStateTitle,
} from "@/components/ui/error-state.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { TitleGrid, TitleGridSkeleton } from "@/components/media/title-grid.tsx";
import { useBrowseResults } from "@/hooks/use-browse.ts";
import { useLoadMoreSentinel } from "@/hooks/use-load-more-sentinel.ts";
import { getErrorMessage } from "@/services/api/client.ts";
import type { BrowseFilters } from "@/services/api/types.ts";
import { contentProvider } from "@/services/providers/provider-registry.ts";

type Props = { filters: BrowseFilters; hasActiveFilters: boolean; onReset: () => void };

function Unsupported() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Database />
        </EmptyMedia>
        <EmptyTitle>Browsing is not available yet</EmptyTitle>
        <EmptyDescription>
          Your API is connected, but no browse endpoint is configured. Add one in the API settings
          file to enable filters, sorting and search.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

/** Results area: loading, error, empty and infinite-scroll states. */
export default function BrowseResults({ filters, hasActiveFilters, onReset }: Props) {
  const query = useBrowseResults(filters);
  const { fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError } = query;

  const sentinelRef = useLoadMoreSentinel(
    () => void fetchNextPage(),
    Boolean(hasNextPage) && !isFetchingNextPage && !isFetchNextPageError,
  );

  if (!contentProvider.capabilities.browse) return <Unsupported />;
  if (query.isPending) return <TitleGridSkeleton />;

  if (query.isError) {
    return (
      <ErrorState>
        <ErrorStateHeader>
          <ErrorStateMedia variant="icon">
            <Film />
          </ErrorStateMedia>
          <ErrorStateTitle>Could not load titles</ErrorStateTitle>
          <ErrorStateDescription>{getErrorMessage(query.error)}</ErrorStateDescription>
        </ErrorStateHeader>
        <ErrorStateContent>
          <Button size="sm" onClick={() => void query.refetch()} className="gap-2">
            <RefreshCw className="size-3.5" /> Try again
          </Button>
        </ErrorStateContent>
      </ErrorState>
    );
  }

  const items = query.data.pages.flatMap((page) => page.items);

  if (items.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <SearchX />
          </EmptyMedia>
          <EmptyTitle>No titles found</EmptyTitle>
          <EmptyDescription>
            {hasActiveFilters
              ? "Nothing matches these filters. Try removing some of them."
              : "There is nothing to show here yet."}
          </EmptyDescription>
        </EmptyHeader>
        {hasActiveFilters && (
          <EmptyContent>
            <Button size="sm" onClick={onReset}>
              Clear filters
            </Button>
          </EmptyContent>
        )}
      </Empty>
    );
  }

  return (
    <div className="space-y-8">
      <TitleGrid items={items} />

      {hasNextPage && !isFetchNextPageError && (
        <div ref={sentinelRef} className="flex h-12 items-center justify-center" aria-live="polite">
          {isFetchingNextPage && <Spinner />}
        </div>
      )}

      {isFetchNextPageError && (
        <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
          <p>Could not load more titles.</p>
          <Button size="sm" variant="secondary" onClick={() => void fetchNextPage()}>
            Try again
          </Button>
        </div>
      )}

      {!hasNextPage && (
        <p className="text-center text-sm text-muted-foreground">
          {items.length} title{items.length === 1 ? "" : "s"} - you have reached the end.
        </p>
      )}
    </div>
  );
}
