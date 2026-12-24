import { useQuery } from "@tanstack/react-query";
import type { ContentDetails } from "@/services/api/types.ts";
import { getNextTvmazeEpisode } from "@/services/tvmaze.ts";

const SIX_HOURS = 6 * 60 * 60 * 1000;

/** Finds the next scheduled episode from TVmaze for a matched series. */
export function useTvmazeNextEpisode(item: ContentDetails) {
  const isSeries = item.type === "series" || item.format === "series";
  return useQuery({
    queryKey: ["tvmaze-next-episode", item.imdbId],
    queryFn: ({ signal }) =>
      item.imdbId
        ? getNextTvmazeEpisode(item.imdbId, item.title, signal)
        : Promise.resolve(null),
    enabled: isSeries && Boolean(item.imdbId),
    staleTime: SIX_HOURS,
  });
}
