import type { StreamSource } from "@/services/api/types.ts";

/** Only states the player has actually observed. Nothing is guessed. */
export type ServerHealth =
  | { status: "untested" }
  | { status: "connecting" }
  | { status: "ready" }
  | { status: "playing" }
  /** Embedded players load in an iframe and cannot report whether video plays. */
  | { status: "embedded" }
  | { status: "failed"; reason: string };

export type ServerState = {
  order: string[];
  activeId: string | null;
  health: Record<string, ServerHealth>;
  /** Bumped on every (re)connect so the player remounts even for the same server. */
  attempt: number;
};

export type ServerAction =
  | { type: "select"; id: string }
  | { type: "loaded"; id: string }
  | { type: "playing"; id: string; embedded: boolean }
  | { type: "fail"; id: string; reason: string; autoFallback: boolean }
  | { type: "retryAll" };

/** Preferred server first; otherwise keeps the order the data source returned. */
export function orderSources(
  sources: StreamSource[],
  preferredServer?: string,
): StreamSource[] {
  if (!preferredServer) return sources;
  const preferred = sources.filter((s) => s.server === preferredServer);
  return preferred.length === 0
    ? sources
    : [...preferred, ...sources.filter((s) => s.server !== preferredServer)];
}

const connectingHealth = (order: string[], activeId: string | null) =>
  Object.fromEntries(
    order.map((id): [string, ServerHealth] => [
      id,
      id === activeId ? { status: "connecting" } : { status: "untested" },
    ]),
  );

export function initServerState(order: string[]): ServerState {
  const activeId = order[0] ?? null;
  return {
    order,
    activeId,
    health: connectingHealth(order, activeId),
    attempt: 0,
  };
}

/** Next server after `fromId` (wrapping around) that has not failed yet. */
export function findNextCandidate(
  state: ServerState,
  fromId: string | null,
): string | null {
  const { order, health } = state;
  const start = fromId === null ? -1 : order.indexOf(fromId);
  for (let step = 1; step <= order.length; step++) {
    const id = order[(start + step) % order.length];
    if (id !== fromId && health[id]?.status !== "failed") return id;
  }
  return null;
}

export function serverReducer(
  state: ServerState,
  action: ServerAction,
): ServerState {
  switch (action.type) {
    case "select": {
      if (!state.order.includes(action.id)) return state;
      return {
        ...state,
        activeId: action.id,
        attempt: state.attempt + 1,
        health: { ...state.health, [action.id]: { status: "connecting" } },
      };
    }
    case "loaded": {
      if (action.id !== state.activeId) return state;
      return {
        ...state,
        health: { ...state.health, [action.id]: { status: "ready" } },
      };
    }
    case "playing": {
      // Ignore late events from a server the user already left.
      if (action.id !== state.activeId) return state;
      return {
        ...state,
        health: {
          ...state.health,
          [action.id]: { status: action.embedded ? "embedded" : "playing" },
        },
      };
    }
    case "fail": {
      if (action.id !== state.activeId) return state;
      const failed: ServerState = {
        ...state,
        health: {
          ...state.health,
          [action.id]: { status: "failed", reason: action.reason },
        },
      };
      if (!action.autoFallback) return failed;
      const next = findNextCandidate(failed, action.id);
      return next === null
        ? failed
        : serverReducer(failed, { type: "select", id: next });
    }
    case "retryAll": {
      const activeId = state.order[0] ?? null;
      return {
        ...state,
        activeId,
        attempt: state.attempt + 1,
        health: connectingHealth(state.order, activeId),
      };
    }
  }
}
