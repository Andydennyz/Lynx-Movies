import { useQuery } from "@tanstack/react-query";
import type { CollectionKey } from "../services/api/types.ts";
import { contentProvider } from "../services/providers/provider-registry.ts";

const FIVE_MINUTES = 5 * 60 * 1000;

/** Fetches a home/browse collection; disabled when the provider lacks it. */
export function useCollection(key: CollectionKey, enabled = true) {
  const supported = contentProvider.collections.includes(key);
  return useQuery({
    queryKey: ["collection", contentProvider.id, key],
    queryFn: ({ signal }) => contentProvider.getCollection(key, signal),
    enabled: supported && enabled,
    staleTime: FIVE_MINUTES,
  });
}

export function useGenres() {
  return useQuery({
    queryKey: ["genres", contentProvider.id],
    queryFn: ({ signal }) => contentProvider.getGenres(signal),
    staleTime: FIVE_MINUTES * 12,
  });
}

export function isCollectionSupported(key: CollectionKey): boolean {
  return contentProvider.collections.includes(key);
}
