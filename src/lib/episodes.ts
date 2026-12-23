import type { ContentSummary, Episode, Season } from "@/services/api/types.ts";

export function isEpisodic(item: Pick<ContentSummary, "type" | "format">): boolean {
  return item.type === "series" || item.format === "series";
}

export type EpisodeRef = { season: Season; episode: Episode };

/** The episode after (season, episode), crossing into the next season. Null at the end. */
export function getNextEpisode(
  seasons: Season[],
  seasonNumber: number,
  episodeNumber: number,
): EpisodeRef | null {
  const playable = seasons.filter((s) => s.episodes.length > 0);
  const seasonIndex = playable.findIndex((s) => s.number === seasonNumber);
  if (seasonIndex === -1) return null;
  const season = playable[seasonIndex];
  const episodeIndex = season.episodes.findIndex((e) => e.number === episodeNumber);
  if (episodeIndex === -1) return null;
  if (episodeIndex + 1 < season.episodes.length) {
    return { season, episode: season.episodes[episodeIndex + 1] };
  }
  const nextSeason = playable[seasonIndex + 1];
  return nextSeason ? { season: nextSeason, episode: nextSeason.episodes[0] } : null;
}

export const episodeLabel = (season: number, episode: number): string => `S${season} E${episode}`;
