import { API_ENDPOINTS } from "./endpoints.ts";

export type ApiErrorKind = "network" | "timeout" | "http" | "parse" | "config";

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;

  constructor(kind: ApiErrorKind, message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
  }
}

const DEFAULT_TIMEOUT_MS = 10_000;

/** Resolves an endpoint path against the configured base URL and validates it. */
export function buildUrl(path: string): string {
  const base = API_ENDPOINTS.baseUrl;
  if (!base) throw new ApiError("config", "No API base URL is configured.");
  const url = new URL(path, base);
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new ApiError("config", "The API URL must use http or https.");
  }
  return url.toString();
}

type FetchOptions = { signal?: AbortSignal; timeoutMs?: number };

/** Centralized JSON fetch with timeout, cancellation and consistent errors. */
export async function fetchJson(
  url: string,
  { signal, timeoutMs = DEFAULT_TIMEOUT_MS }: FetchOptions = {},
): Promise<unknown> {
  const timeout = AbortSignal.timeout(timeoutMs);
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;

  let response: Response;
  try {
    response = await fetch(url, {
      signal: combined,
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    if (timeout.aborted) {
      throw new ApiError("timeout", "The server took too long to respond.");
    }
    throw new ApiError("network", "Could not reach the server.");
  }

  if (!response.ok) {
    throw new ApiError(
      "http",
      `The server responded with an error (${response.status}).`,
      response.status,
    );
  }

  try {
    return await response.json();
  } catch {
    throw new ApiError("parse", "The server sent an unreadable response.");
  }
}

/** Converts any thrown value into a short, safe message for the UI. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return "Something went wrong while loading this content.";
}
