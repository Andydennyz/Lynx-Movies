import { createTmdbProvider } from "./tmdb-provider.ts";
import type { ContentProvider } from "./types.ts";

export const contentProvider: ContentProvider = createTmdbProvider();
