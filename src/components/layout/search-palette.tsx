import { Clock, CornerDownLeft, Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { TYPE_LABELS, getMetaLine } from "@/components/media/format.ts";
import Artwork from "@/components/media/artwork.tsx";
import { NAV_ITEMS } from "@/components/layout/nav-items.ts";
import { useDebounce } from "@/hooks/use-debounce.ts";
import { useTitleSearch } from "@/hooks/use-browse.ts";
import { getErrorMessage } from "@/services/api/client.ts";
import type { ContentSummary, ContentType } from "@/services/api/types.ts";
import { contentProvider } from "@/services/providers/provider-registry.ts";
import { prefetchTitleDetails } from "@/hooks/use-title-details.ts";
import { preloadRoute } from "@/lib/route-preload.ts";
import { useSearchStore } from "@/stores/search-store.ts";
import { titlePath } from "@/lib/routes.ts";

const GROUP_ORDER: ContentType[] = ["movie", "series", "anime"];
const GROUP_HEADINGS: Record<ContentType, string> = {
  movie: "Movies",
  series: "TV Series",
  anime: "Anime",
};

function groupByType(items: ContentSummary[]) {
  return GROUP_ORDER.map((type) => ({
    type,
    items: items.filter((item) => item.type === type),
  })).filter((group) => group.items.length > 0);
}

function ResultSkeleton() {
  return (
    <div className="space-y-2 p-3" aria-hidden>
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="h-14 w-10 rounded-md" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Ctrl/Cmd+K search: recents, page shortcuts and grouped title results. */
export default function SearchPalette() {
  const navigate = useNavigate();
  const open = useSearchStore((s) => s.open);
  const setOpen = useSearchStore((s) => s.setOpen);
  const recents = useSearchStore((s) => s.recents);
  const addRecent = useSearchStore((s) => s.addRecent);
  const removeRecent = useSearchStore((s) => s.removeRecent);
  const clearRecents = useSearchStore((s) => s.clearRecents);

  const [input, setInput] = useState("");
  const term = input.trim();
  const [debounced] = useDebounce(term, 150);
  // Debouncing lags the input, so treat "typed but not yet searched" as loading.
  const settled = debounced === term;
  const search = useTitleSearch(debounced);

  const close = () => setOpen(false);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setInput("");
  };

  const openTitle = (item: ContentSummary) => {
    addRecent(item.title);
    close();
    setInput("");
    prefetchTitleDetails(item.id);
    navigate(titlePath(item.id));
  };

  const seeAll = (query: string) => {
    addRecent(query);
    close();
    setInput("");
    navigate(`/explore?q=${encodeURIComponent(query)}`);
  };

  const goTo = (to: string) => {
    close();
    setInput("");
    navigate(to);
  };

  const pageMatches = NAV_ITEMS.filter(
    (item) => item.ready && term !== "" && item.label.toLowerCase().includes(term.toLowerCase()),
  );
  const groups = groupByType(search.data?.items ?? []);
  const showLoading = term !== "" && (!settled || search.isFetching) && !search.data;
  const browseUnavailable = !contentProvider.capabilities.browse;

  return (
    <CommandDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Search"
      shouldFilter={false}
      description="Search titles and jump to pages"
      className="max-w-xl rounded-2xl border-white/10 bg-popover/95 backdrop-blur-xl sm:max-w-xl"
    >
      <CommandInput
        value={input}
        onValueChange={setInput}
        placeholder="Search movies, series, anime..."
      />
      <CommandList className="max-h-[60vh]">
        {term === "" && (
          <>
            {recents.length > 0 && (
              <CommandGroup heading="Recent searches">
                {recents.map((recent) => (
                  <CommandItem key={recent} value={`recent-${recent}`} onSelect={() => seeAll(recent)}>
                    <Clock />
                    <span className="flex-1 truncate">{recent}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${recent} from recent searches`}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeRecent(recent);
                      }}
                      className="cursor-pointer rounded p-1 text-muted-foreground hover:bg-white/10 hover:text-foreground"
                    >
                      <X className="size-3.5" />
                    </button>
                  </CommandItem>
                ))}
                <CommandItem value="clear-recents" onSelect={clearRecents} className="text-muted-foreground">
                  Clear recent searches
                </CommandItem>
              </CommandGroup>
            )}
            {recents.length > 0 && <CommandSeparator />}
            <CommandGroup heading="Go to">
              {NAV_ITEMS.filter((item) => item.ready).map((item) => (
                <CommandItem key={item.to} value={`page-${item.to}`} onPointerMove={() => preloadRoute(item.to)} onFocus={() => preloadRoute(item.to)} onSelect={() => goTo(item.to)}>
                  <item.icon />
                  {item.label}
                </CommandItem>
              ))}
            </CommandGroup>
            <p className="px-4 py-3 text-xs text-muted-foreground">
              Type to search titles. Use the arrow keys to move and Enter to select.
            </p>
          </>
        )}

        {term !== "" && (
          <>
            {pageMatches.length > 0 && (
              <CommandGroup heading="Pages">
                {pageMatches.map((item) => (
                  <CommandItem key={item.to} value={`page-${item.to}`} onPointerMove={() => preloadRoute(item.to)} onFocus={() => preloadRoute(item.to)} onSelect={() => goTo(item.to)}>
                    <item.icon />
                    {item.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {browseUnavailable && (
              <p className="px-4 py-6 text-center text-sm text-muted-foreground">
                Title search is not available: no browse endpoint is configured.
              </p>
            )}

            {!browseUnavailable && showLoading && <ResultSkeleton />}

            {!browseUnavailable && search.isError && (
              <div className="space-y-2 px-4 py-6 text-center text-sm">
                <p className="text-muted-foreground">{getErrorMessage(search.error)}</p>
                <button
                  type="button"
                  onClick={() => void search.refetch()}
                  className="cursor-pointer font-medium text-primary hover:underline"
                >
                  Try again
                </button>
              </div>
            )}

            {!browseUnavailable &&
              !search.isError &&
              groups.map((group) => (
                <CommandGroup key={group.type} heading={GROUP_HEADINGS[group.type]}>
                  {group.items.map((item) => (
                    <CommandItem
                      key={item.id}
                      value={`title-${item.id}`}
                      onPointerMove={() => preloadRoute(titlePath(item.id))}
                      onFocus={() => preloadRoute(titlePath(item.id))}
                      onSelect={() => openTitle(item)}
                      className="gap-3 py-2"
                    >
                      <Artwork src={item.posterUrl} alt="" className="h-14 w-10 shrink-0 rounded-md" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{item.title}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {[TYPE_LABELS[item.type], getMetaLine(item)].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}

            {!browseUnavailable && !search.isError && settled && search.data && groups.length === 0 && (
              <CommandEmpty>
                {pageMatches.length > 0 ? "No titles match." : `No results for "${term}".`}
              </CommandEmpty>
            )}

            {!browseUnavailable && (
              <>
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem value="see-all" onSelect={() => seeAll(term)}>
                    <Search />
                    <span className="flex-1 truncate">See all results for &ldquo;{term}&rdquo;</span>
                    <CornerDownLeft className="size-3.5" />
                  </CommandItem>
                </CommandGroup>
              </>
            )}
          </>
        )}
      </CommandList>
    </CommandDialog>
  );
}
