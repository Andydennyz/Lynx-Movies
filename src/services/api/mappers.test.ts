import { describe, expect, it } from "vitest";
import { mapContentDetails } from "./mappers.ts";

const BASE = { id: 7, type: "series", title: "Orbit", genres: ["Drama"] };

describe("mapContentDetails", () => {
  it("returns null for responses that are not a valid title", () => {
    expect(mapContentDetails(null)).toBeNull();
    expect(mapContentDetails({ id: 1 })).toBeNull();
  });

  it("defaults optional credits and episodes to empty lists", () => {
    const details = mapContentDetails(BASE);
    expect(details?.id).toBe("7");
    expect(details?.cast).toEqual([]);
    expect(details?.seasonList).toEqual([]);
  });

  it("keeps episode guides and stringifies episode ids", () => {
    const details = mapContentDetails({
      ...BASE,
      seasonList: [{ number: 1, episodes: [{ id: 9, number: 1, title: "Pilot" }] }],
    });
    expect(details?.seasonList[0].episodes[0]).toMatchObject({ id: "9", number: 1, title: "Pilot" });
  });

  it("drops malformed extras instead of failing the whole page", () => {
    const details = mapContentDetails({ ...BASE, cast: "not-a-list" });
    expect(details?.title).toBe("Orbit");
    expect(details?.cast).toEqual([]);
  });
});
