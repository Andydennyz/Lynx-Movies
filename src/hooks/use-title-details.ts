import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client.ts";
import type { ContentSummary } from "../services/api/types.ts";
import { contentProvider } from "../services/providers/provider-registry.ts";

const FIVE_MINUTES = 5 * 60 * 1000;

export function prefetchTitleDetails(id: string): void {
  if (!contentProvider.capabilities.details) return;
  void queryClient.prefetchQuery({
    queryKey: ["details", contentProvider.id, id],
    queryFn: ({ signal }) => contentProvider.getDetails(id, signal),
    staleTime: FIVE_MINUTES,
  });
}

/** Full details for one title. Resolves to null when the id does not exist. */
export function useTitleDetails(id: string | undefined) {
  return useQuery({
    queryKey: ["details", contentProvider.id, id],
    queryFn: ({ signal }) => contentProvider.getDetails(id ?? "", signal),
    enabled: Boolean(id) && contentProvider.capabilities.details,
    staleTime: FIVE_MINUTES,
  });
}

/** Related titles. Waits for the title so it can use its type and genres. */
export function useSimilarTitles(item: ContentSummary | undefined) {
  return useInfiniteQuery({
    queryKey: ["similar", contentProvider.id, item?.id],
    initialPageParam: 0,
    queryFn: ({ pageParam, signal }) =>
      item
        ? contentProvider.getSimilar(item, pageParam, signal)
        : { items: [], hasMore: false },
    getNextPageParam: (lastPage) => lastPage.nextPage,
    enabled: item !== undefined,
    staleTime: FIVE_MINUTES,
  });
}
