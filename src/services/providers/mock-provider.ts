import type { CollectionKey, ContentDetails, ContentSummary, Season } from "../api/types.ts";
import type { ContentProvider } from "./types.ts";
import { runBrowse } from "./browse-utils.ts";
import { getSampleStreams } from "./sample-streams.ts";

/**
 * ===================================================================
 *  MOCK DATA - SAMPLE CONTENT ONLY
 * ===================================================================
 *  Every title below is fictional sample data used to demonstrate the UI.
 *  It is NOT returned by any real API. The app shows a "Sample data" badge
 *  whenever this provider is active. Remove it by configuring
 *  src/services/api/endpoints.ts.
 */
const photo = (id: string, w: number, h: number) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&fm=jpg&q=75&w=${w}&h=${h}`;

const poster = (id: string) => photo(id, 480, 720);
const backdrop = (id: string) => photo(id, 1920, 1080);

type Art = { poster: string; backdrop: string };
const art = (id: string): Art => ({
  poster: poster(id),
  backdrop: backdrop(id),
});

const ART = {
  neon: art("1601042879364-f3947d3f9c16"),
  nightWalk: art("1519608487953-e999c86e7455"),
  cyberCity: art("1672872476232-da16b45c9001"),
  astronaut: art("1581822261290-991b38693d1b"),
  floating: art("1494022299300-899b96e49893"),
  moon: art("1660228652863-891f27cbe45c"),
  mountain: art("1527348857765-589fb3b5d6f6"),
  noir: art("1511954404553-67ad24c63441"),
  castle: art("1594845222764-ab15e51f280a"),
  lanterns: art("1573455494060-c5595004fb6c"),
  lanternRed: art("1572940639050-49166eb37404"),
  desert: art("1541832039-cab7e4310f28"),
  fogHouse: art("1494376877685-d3d2559d4f82"),
  forest: art("1641667838410-b257ca266e38"),
  alley: art("1745796475594-cb3f937ce7ec"),
  tram: art("1516900557549-41557d405adf"),
  towers: art("1535391879778-3bae11d29a24"),
};

type Seed = Omit<ContentSummary, "id" | "posterUrl" | "backdropUrl"> & {
  art: Art;
  collections: CollectionKey[];
};

const SEEDS: Seed[] = [
  {
    type: "movie",
    title: "Neon Meridian",
    year: 2025,
    rating: 8.4,
    genres: ["Science Fiction", "Thriller"],
    runtimeMinutes: 138,
    overview:
      "In a rain-soaked megacity, a signal courier discovers a message that was never meant to be delivered and a conspiracy buried beneath the skyline.",
    art: ART.neon,
    collections: ["featured", "trending", "popular-movies", "recently-added"],
    isNew: true,
  },
  {
    type: "series",
    title: "The Last Orbit",
    year: 2024,
    rating: 8.9,
    genres: ["Science Fiction", "Drama"],
    seasons: 3,
    episodes: 28,
    overview:
      "A skeleton crew drifts at the edge of the solar system, forced to choose between going home and finishing the mission that defines them.",
    art: ART.astronaut,
    collections: ["featured", "trending", "popular-series"],
  },
  {
    type: "anime",
    format: "series",
    status: "ongoing",
    title: "Lantern Requiem",
    year: 2026,
    rating: 8.7,
    genres: ["Fantasy", "Adventure", "Animation"],
    seasons: 1,
    episodes: 14,
    overview:
      "Every festival night, the lanterns of an old mountain town carry the memories of the dead. One girl learns to read them and follows them somewhere dangerous.",
    art: ART.lanterns,
    collections: [
      "featured",
      "trending",
      "anime-popular",
      "anime-ongoing",
      "anime-updated",
      "anime-series",
      "recently-added",
    ],
    isNew: true,
  },
  {
    type: "movie",
    title: "Hollow Crown",
    year: 2023,
    rating: 7.8,
    genres: ["Fantasy", "Drama"],
    runtimeMinutes: 152,
    overview:
      "A fading kingdom crowns the one heir nobody wanted, and the fog rolling across the moors may not be the only thing coming for the throne.",
    art: ART.castle,
    collections: ["trending", "popular-movies"],
  },
  {
    type: "series",
    title: "Midnight Ledger",
    year: 2025,
    rating: 8.2,
    genres: ["Crime", "Mystery", "Thriller"],
    seasons: 2,
    episodes: 16,
    overview:
      "An accountant with a perfect memory is pulled into a decades-old case after one number in a ledger refuses to add up.",
    art: ART.noir,
    collections: ["trending", "popular-series", "recently-added"],
    isNew: true,
  },
  {
    type: "movie",
    title: "Dune of Echoes",
    year: 2024,
    rating: 7.6,
    genres: ["Adventure", "Science Fiction"],
    runtimeMinutes: 129,
    overview:
      "Two rival surveyors cross a silent desert whose sand seems to repeat every word they speak.",
    art: ART.desert,
    collections: ["popular-movies"],
  },
  {
    type: "anime",
    format: "movie",
    status: "completed",
    title: "Quiet Skies, Distant Moon",
    year: 2024,
    rating: 8.5,
    genres: ["Romance", "Animation", "Science Fiction"],
    runtimeMinutes: 112,
    overview:
      "Two pen pals on opposite sides of a lunar colony talk every night, and slowly realize they have never actually met.",
    art: ART.moon,
    collections: ["anime-popular", "anime-movies", "trending"],
  },
  {
    type: "movie",
    title: "The Fogline",
    year: 2022,
    rating: 7.4,
    genres: ["Horror", "Mystery"],
    runtimeMinutes: 104,
    overview:
      "A family inherits a house at the edge of a valley where the fog arrives at the same hour every evening, and leaves something behind.",
    art: ART.fogHouse,
    collections: ["popular-movies"],
  },
  {
    type: "series",
    title: "Tram Line Zero",
    year: 2023,
    rating: 7.9,
    genres: ["Drama", "Mystery"],
    seasons: 2,
    episodes: 18,
    overview:
      "Strangers on the last night tram share one secret each, and by morning the city will know all of them.",
    art: ART.tram,
    collections: ["popular-series"],
  },
  {
    type: "anime",
    format: "series",
    status: "completed",
    title: "Crimson Alley Chronicles",
    year: 2022,
    rating: 8.1,
    genres: ["Action", "Mystery", "Animation"],
    seasons: 2,
    episodes: 36,
    overview:
      "A retired courier and a stray apprentice run errands for the city's hidden districts, where every delivery changes who owns the night.",
    art: ART.lanternRed,
    collections: ["anime-popular", "anime-series", "anime-updated"],
  },
  {
    type: "series",
    title: "Static Bloom",
    year: 2026,
    rating: 8.0,
    genres: ["Science Fiction", "Drama"],
    seasons: 1,
    episodes: 8,
    overview:
      "When a city's broadcast towers begin to hum a melody no one wrote, a radio engineer follows the sound to its source.",
    art: ART.cyberCity,
    collections: ["recently-added", "trending"],
    isNew: true,
  },
  {
    type: "movie",
    title: "Where the Rain Remembers",
    year: 2025,
    rating: 8.0,
    genres: ["Drama", "Romance"],
    runtimeMinutes: 117,
    overview:
      "A translator returns to a city she left twenty years ago and finds the streets still keep their promises, even when people do not.",
    art: ART.nightWalk,
    collections: ["popular-movies", "recently-added"],
    isNew: true,
  },
  {
    type: "anime",
    format: "series",
    status: "ongoing",
    title: "Skyward Cartographers",
    year: 2026,
    rating: 8.3,
    genres: ["Adventure", "Fantasy", "Animation"],
    seasons: 1,
    episodes: 9,
    overview:
      "A guild of mapmakers charts floating islands that change shape overnight, and one of them is mapping a place that should not exist.",
    art: ART.mountain,
    collections: ["anime-ongoing", "anime-updated", "anime-series", "anime-popular"],
    isNew: true,
  },
  {
    type: "movie",
    title: "Weightless",
    year: 2021,
    rating: 7.7,
    genres: ["Science Fiction", "Drama"],
    runtimeMinutes: 124,
    overview:
      "A repair technician is stranded outside a station with ninety minutes of air and a conversation she cannot end.",
    art: ART.floating,
    collections: ["popular-movies"],
  },
  {
    type: "series",
    title: "Verdant Hollow",
    year: 2024,
    rating: 7.5,
    genres: ["Horror", "Fantasy"],
    seasons: 2,
    episodes: 14,
    overview:
      "A forest ranger documents impossible trees that grow only where something has been buried.",
    art: ART.forest,
    collections: ["popular-series"],
  },
  {
    type: "anime",
    format: "movie",
    status: "completed",
    title: "Paper Tigers of Shinjuku",
    year: 2023,
    rating: 8.2,
    genres: ["Action", "Crime", "Animation"],
    runtimeMinutes: 98,
    overview:
      "One night, three rival delivery crews, and a package that every gang in the district wants back.",
    art: ART.towers,
    collections: ["anime-movies", "anime-popular"],
  },
  {
    type: "movie",
    title: "Backstreet Verdict",
    year: 2020,
    rating: 7.2,
    genres: ["Crime", "Thriller"],
    runtimeMinutes: 111,
    overview:
      "A disgraced lawyer takes one last case in an alley court that officially no longer exists.",
    art: ART.alley,
    collections: ["recently-added"],
  },
];

const MOCK_ITEMS: ContentSummary[] = SEEDS.map((seed, index) => {
  const { art: seedArt, collections: _collections, ...rest } = seed;
  void _collections;
  return {
    ...rest,
    id: `mock-${index + 1}`,
    posterUrl: seedArt.poster,
    backdropUrl: seedArt.backdrop,
  };
});

const MOCK_GENRES = [
  "Action",
  "Adventure",
  "Animation",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Fantasy",
  "Horror",
  "Mystery",
  "Romance",
  "Science Fiction",
  "Thriller",
];

const COLLECTION_KEYS: readonly CollectionKey[] = [
  "featured",
  "trending",
  "popular-movies",
  "popular-series",
  "anime-popular",
  "anime-updated",
  "anime-ongoing",
  "anime-movies",
  "anime-series",
  "recently-added",
];

const simulateLatency = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

/** Splits the sample episode total across seasons. Titles are generic on purpose. */
function buildSampleSeasons(item: ContentSummary): Season[] {
  const isEpisodic = item.type === "series" || item.format === "series";
  if (!isEpisodic || !item.seasons || !item.episodes) return [];
  const base = Math.floor(item.episodes / item.seasons);
  const extra = item.episodes % item.seasons;
  return Array.from({ length: item.seasons }, (_, s) => {
    const count = base + (s < extra ? 1 : 0);
    return {
      number: s + 1,
      episodes: Array.from({ length: count }, (_, e) => ({
        id: `${item.id}-s${s + 1}e${e + 1}`,
        number: e + 1,
        title: `Episode ${e + 1}`,
      })),
    };
  });
}

function toSampleDetails(item: ContentSummary): ContentDetails {
  return { ...item, cast: [], directors: [], seasonList: buildSampleSeasons(item) };
}

/** Related titles: most shared genres first, then rating. Never includes the title itself. */
function findSimilar(item: ContentSummary): ContentSummary[] {
  return MOCK_ITEMS.filter((other) => other.id !== item.id)
    .map((other) => ({
      other,
      overlap: other.genres.filter((g) => item.genres.includes(g)).length,
    }))
    .filter(({ overlap }) => overlap > 0)
    .sort((a, b) => b.overlap - a.overlap || (b.other.rating ?? 0) - (a.other.rating ?? 0))
    .slice(0, 12)
    .map(({ other }) => other);
}

export function createMockProvider(): ContentProvider {
  return {
    id: "mock",
    label: "Sample data",
    origin: "mock",
    collections: COLLECTION_KEYS,
    capabilities: { browse: true, details: true, streams: true },
    embedHosts: [],
    // Small on purpose: the sample catalog is tiny, so this keeps infinite scroll visible.
    pageSize: 8,
    async getCollection(key, signal) {
      await simulateLatency(450, signal);
      return SEEDS.flatMap((seed, index) =>
        seed.collections.includes(key) ? [MOCK_ITEMS[index]] : [],
      );
    },
    async getGenres(signal) {
      await simulateLatency(150, signal);
      return MOCK_GENRES;
    },
    async browse(query, signal) {
      await simulateLatency(350, signal);
      return runBrowse(MOCK_ITEMS, query);
    },
    async getDetails(id, signal) {
      await simulateLatency(400, signal);
      const item = MOCK_ITEMS.find((candidate) => candidate.id === id);
      return item ? toSampleDetails(item) : null;
    },
    async getSimilar(item, signal) {
      await simulateLatency(300, signal);
      return findSimilar(item);
    },
    async getStreams(target, signal) {
      await simulateLatency(250, signal);
      return getSampleStreams(target);
    },
  };
}
