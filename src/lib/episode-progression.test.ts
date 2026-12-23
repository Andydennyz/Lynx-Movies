import { describe, expect, it } from "vitest";
import type { Episode, Season } from "@/services/api/types.ts";
import { getNextEpisodeSelection } from "./episode-progression.ts";

const episode = (number: number): Episode => ({ id: `e${number}`, number });
const season = (number: number, episodes: Episode[]): Season => ({
  number,
  episodes,
});
const seasons = [
  season(1, [episode(1), episode(2)]),
  season(2, []),
  season(3, [episode(1)]),
];

describe("getNextEpisodeSelection", () => {
  it("returns the next episode in the current season", () => {
    expect(
      getNextEpisodeSelection(seasons, {
        season: seasons[0]!,
        episode: seasons[0]!.episodes[0]!,
      }),
    ).toEqual({ season: seasons[0], episode: seasons[0]!.episodes[1] });
  });

  it("moves to the next playable season when the current one ends", () => {
    expect(
      getNextEpisodeSelection(seasons, {
        season: seasons[0]!,
        episode: seasons[0]!.episodes[1]!,
      }),
    ).toEqual({ season: seasons[2], episode: seasons[2]!.episodes[0] });
  });

  it("returns null at the end of the series or without a selection", () => {
    expect(
      getNextEpisodeSelection(seasons, {
        season: seasons[2]!,
        episode: seasons[2]!.episodes[0]!,
      }),
    ).toBeNull();
    expect(getNextEpisodeSelection(seasons, null)).toBeNull();
  });
});
