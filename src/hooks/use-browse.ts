import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import type { BrowseFilters } from "@/services/api/types.ts";
import { contentProvider } from "@/services/providers/provider-registry.ts";

const ONE_MINUTE = 60 * 1000;

/** Paginated results for Explore and the category pages (infinite scroll). */
export function useBrowseResults(filters: BrowseFilters) {
  return useInfiniteQuery({
    queryKey: ["browse", contentProvider.id, filters],
    enabled: contentProvider.capabilities.browse,
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      contentProvider.browse(
        { ...filters, page: pageParam, pageSize: contentProvider.pageSize },
        signal,
      ),
    getNextPageParam: (lastPage, pages) => (lastPage.hasMore ? pages.length + 1 : undefined),
    staleTime: ONE_MINUTE,
  });
}

/** Single-page title search used by the command palette. */
export function useTitleSearch(q: string) {
  const enabled = contentProvider.capabilities.browse && q.length > 0;
  return useQuery({
    queryKey: ["search", contentProvider.id, q],
    enabled,
    queryFn: ({ signal }) =>
      contentProvider.browse(
        {
          q,
          type: "all",
          genres: [],
          sort: "recommended",
          minRating: 0,
          status: "any",
          page: 1,
          pageSize: 20,
        },
        signal,
      ),
    staleTime: ONE_MINUTE,
  });
}
