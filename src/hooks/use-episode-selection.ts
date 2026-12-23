import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import type { Episode, Season } from "@/services/api/types.ts";

export type EpisodeSelection = {
  season: Season;
  episode: Episode;
};

const parsePositive = (value: string | null): number | undefined => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
};

/**
 * Selected season/episode lives in the URL (?s=2&e=5) so it survives refresh and
 * can be shared. Invalid or missing values fall back to the first episode.
 */
export function useEpisodeSelection(seasons: Season[]) {
  const [params, setParams] = useSearchParams();
  const seasonParam = parsePositive(params.get("s"));
  const episodeParam = parsePositive(params.get("e"));

  const selection = useMemo<EpisodeSelection | null>(() => {
    const playable = seasons.filter((s) => s.episodes.length > 0);
    if (playable.length === 0) return null;
    const season =
      playable.find((s) => s.number === seasonParam) ?? playable[0];
    const episode =
      season.episodes.find((e) => e.number === episodeParam) ??
      season.episodes[0];
    return { season, episode };
  }, [seasons, seasonParam, episodeParam]);

  const select = useCallback(
    (seasonNumber: number, episodeNumber: number, autoPlay = false) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set("s", String(seasonNumber));
          next.set("e", String(episodeNumber));
          next.delete("t");
          if (autoPlay) next.set("autoplay", "1");
          else next.delete("autoplay");
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  return { selection, select };
}
