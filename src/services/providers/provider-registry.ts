import { isLiveApiConfigured } from "../api/endpoints.ts";
import { createLiveProvider } from "./live-provider.ts";
import { createMockProvider } from "./mock-provider.ts";
import type { ContentProvider } from "./types.ts";

/**
 * Single place that decides where content comes from. The UI only talks to
 * this provider, so swapping mock -> live requires no UI changes.
 */
export const contentProvider: ContentProvider = isLiveApiConfigured()
  ? createLiveProvider()
  : createMockProvider();
