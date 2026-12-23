import { countAdvancedFilters } from "../_lib/filters.ts";
import { useBrowseFilters } from "../_hooks/use-browse-filters.ts";
import type { ContentType } from "@/services/api/types.ts";
import { contentProvider } from "@/services/providers/provider-registry.ts";
import { Database } from "lucide-react";
import ActiveFilters from "./active-filters.tsx";
import BrowseResults from "./browse-results.tsx";
import BrowseToolbar from "./browse-toolbar.tsx";

type Props = {
  title: string;
  description: string;
  /** Fixes the content type (Movies, Series, Anime pages). */
  lockedType?: ContentType;
};

/** Shared layout for Explore and the Movies / Series / Anime pages. */
export default function BrowsePage({ title, description, lockedType }: Props) {
  const { filters, update, reset } = useBrowseFilters(lockedType);
  const hasActiveFilters =
    countAdvancedFilters(filters) > 0 || filters.q !== "" || (!lockedType && filters.type !== "all");

  return (
    <div className="mx-auto max-w-[1800px] space-y-6 px-4 py-8 md:px-8">
      <header className="space-y-1.5">
        <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </header>

      {contentProvider.origin === "mock" && (
        <p className="flex items-center gap-2 text-sm text-amber-200/90">
          <Database className="size-4" /> Showing fictional sample titles - no API connected.
        </p>
      )}

      <BrowseToolbar filters={filters} lockedType={lockedType} onChange={update} />
      <ActiveFilters filters={filters} onChange={update} onReset={reset} />
      <BrowseResults filters={filters} hasActiveFilters={hasActiveFilters} onReset={reset} />
    </div>
  );
}
