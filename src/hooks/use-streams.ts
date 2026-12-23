import { useQuery } from "@tanstack/react-query";
import type { PlaybackTarget } from "@/services/api/types.ts";
import { sanitizeStreamSource } from "@/lib/stream-url.ts";
import { contentProvider } from "@/services/providers/provider-registry.ts";

/** Loads only safe stream sources for the exact title or episode being played. */
export function useStreams(target: PlaybackTarget) {
  return useQuery({
    queryKey: [
      "streams",
      contentProvider.id,
      target.titleId,
      target.season ?? null,
      target.episode ?? null,
    ],
    enabled: Boolean(target.titleId) && contentProvider.capabilities.streams,
    queryFn: async ({ signal }) => {
      const sources = await contentProvider.getStreams(target, signal);
      return sources.flatMap((source) => {
        const safeSource = sanitizeStreamSource(
          source,
          contentProvider.embedHosts,
        );
        return safeSource ? [safeSource] : [];
      });
    },
    staleTime: 30_000,
  });
}
