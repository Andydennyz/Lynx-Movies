import { useQuery } from "@tanstack/react-query";
import type { ContentSummary } from "@/services/api/types.ts";
import { getWatchOptions } from "@/services/watchmode.ts";

const ONE_HOUR = 60 * 60 * 1000;

/** US streaming options, resolved from this title's TMDB ID. */
export function useWatchAvailability(item: ContentSummary | undefined) {
  const mediaType =
    item?.type === "movie" ||
    (item?.type === "anime" && item.format === "movie")
      ? "movie"
      : "tv";
  const tmdbId = item?.id.match(/^(?:movie|tv)-([1-9]\d*)$/)?.[1];

  return useQuery({
    queryKey: ["watchmode", item?.id, "US"],
    queryFn: ({ signal }) =>
      tmdbId ? getWatchOptions(tmdbId, mediaType, signal) : Promise.resolve([]),
    enabled: item !== undefined,
    staleTime: ONE_HOUR,
  });
}
