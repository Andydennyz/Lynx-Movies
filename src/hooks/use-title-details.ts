import { useQuery } from "@tanstack/react-query";
import type { ContentSummary } from "../services/api/types.ts";
import { contentProvider } from "../services/providers/provider-registry.ts";

const FIVE_MINUTES = 5 * 60 * 1000;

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
  return useQuery({
    queryKey: ["similar", contentProvider.id, item?.id],
    queryFn: ({ signal }) => (item ? contentProvider.getSimilar(item, signal) : []),
    enabled: item !== undefined,
    staleTime: FIVE_MINUTES,
  });
}
