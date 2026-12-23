import type { ContentSummary, ContentType } from "@/services/api/types.ts";

export const TYPE_LABELS: Record<ContentType, string> = {
  movie: "Movie",
  series: "Series",
  anime: "Anime",
};

/** Secondary line under a title: only fields the data source supplied. */
export function getMetaLine(item: ContentSummary): string {
  const parts: string[] = [];
  if (item.year) parts.push(String(item.year));
  if (item.type !== "movie" && item.format !== "movie") {
    if (item.seasons) parts.push(`${item.seasons} season${item.seasons > 1 ? "s" : ""}`);
    else if (item.episodes) parts.push(`${item.episodes} eps`);
  } else if (item.runtimeMinutes) {
    parts.push(formatRuntime(item.runtimeMinutes));
  }
  return parts.join(" · ");
}

export function formatRuntime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}
