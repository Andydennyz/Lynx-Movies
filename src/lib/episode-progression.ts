import type { EpisodeSelection } from "@/hooks/use-episode-selection.ts";
import type { Season } from "@/services/api/types.ts";

/** Returns the next episode in provider order, skipping seasons with no episodes. */
export function getNextEpisodeSelection(
  seasons: Season[],
  current: EpisodeSelection | null,
): EpisodeSelection | null {
  if (!current) return null;
  const seasonIndex = seasons.findIndex(
    (season) => season.number === current.season.number,
  );
  if (seasonIndex < 0) return null;

  const currentSeason = seasons[seasonIndex];
  if (!currentSeason) return null;
  const episodeIndex = currentSeason.episodes.findIndex(
    (episode) => episode.number === current.episode.number,
  );
  if (episodeIndex < 0) return null;

  const nextEpisode = currentSeason.episodes[episodeIndex + 1];
  if (nextEpisode) return { season: currentSeason, episode: nextEpisode };

  for (const season of seasons.slice(seasonIndex + 1)) {
    const firstEpisode = season.episodes[0];
    if (firstEpisode) return { season, episode: firstEpisode };
  }
  return null;
}
