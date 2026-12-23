import { Database, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty.tsx";
import { TitleGrid, TitleGridSkeleton } from "@/components/media/title-grid.tsx";
import { useCollection } from "@/hooks/use-collection.ts";
import { getErrorMessage } from "@/services/api/client.ts";

export default function RecentPage() {
  const { data, isPending, isError, error, refetch } = useCollection("recently-added");

  return (
    <div className="mx-auto max-w-[1800px] space-y-6 px-4 py-8 md:px-8">
      <header className="space-y-1.5">
        <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">Recently Added</h1>
        <p className="text-muted-foreground">Fresh arrivals, as supplied by the data source.</p>
      </header>

      {isPending ? (
        <TitleGridSkeleton />
      ) : isError ? (
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-card/60 p-4 ring-1 ring-white/8">
          <p className="text-sm text-muted-foreground">{getErrorMessage(error)}</p>
          <Button size="sm" variant="secondary" className="gap-2" onClick={() => void refetch()}>
            <RefreshCw className="size-3.5" /> Retry
          </Button>
        </div>
      ) : data.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Database />
            </EmptyMedia>
            <EmptyTitle>Nothing new yet</EmptyTitle>
            <EmptyDescription>
              The data source did not return any recently added titles.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <TitleGrid items={data} />
      )}
    </div>
  );
}
