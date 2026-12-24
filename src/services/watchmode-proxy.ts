const WATCHMODE_API_ORIGIN = "https://api.watchmode.com/v1";

type Fetcher = (request: Request, init?: RequestInit) => Promise<Response>;

function jsonError(message: string, status: number): Response {
  return Response.json({ error: message }, { status });
}

export async function handleWatchmodeProxy(
  request: Request,
  apiKey: string | undefined,
  fetcher: Fetcher = fetch,
): Promise<Response> {
  if (request.method !== "GET") {
    return jsonError("Only GET requests are supported.", 405);
  }

  const requestUrl = new URL(request.url);
  let upstreamUrl: URL;

  if (requestUrl.pathname === "/api/watchmode/search") {
    const tmdbId = requestUrl.searchParams.get("tmdb_id") ?? "";
    const mediaType = requestUrl.searchParams.get("media_type");
    if (
      !/^[1-9]\d*$/.test(tmdbId) ||
      !["movie", "tv"].includes(mediaType ?? "")
    ) {
      return jsonError("A valid TMDB ID and media type are required.", 400);
    }

    upstreamUrl = new URL(`${WATCHMODE_API_ORIGIN}/search/`);
    upstreamUrl.searchParams.set("search_field", `tmdb_${mediaType}_id`);
    upstreamUrl.searchParams.set("search_value", tmdbId);
  } else if (requestUrl.pathname === "/api/watchmode/sources") {
    const titleId = requestUrl.searchParams.get("title_id") ?? "";
    if (!/^[1-9]\d*$/.test(titleId)) {
      return jsonError("A valid Watchmode title ID is required.", 400);
    }

    upstreamUrl = new URL(`${WATCHMODE_API_ORIGIN}/title/${titleId}/sources/`);
    upstreamUrl.searchParams.set("regions", "US");
  } else {
    return jsonError("Unknown Watchmode endpoint.", 404);
  }

  if (!apiKey) {
    return jsonError("Watchmode is not configured on the server.", 503);
  }

  const upstream = await fetcher(new Request(upstreamUrl), {
    redirect: "error",
    signal: request.signal,
    headers: {
      Accept: "application/json",
      "X-API-Key": apiKey,
    },
  });
  const headers = new Headers({
    "Content-Type": upstream.headers.get("Content-Type") ?? "application/json",
    "Cache-Control": upstream.ok
      ? "public, max-age=900, s-maxage=3600"
      : "no-store",
  });

  return new Response(upstream.body, { status: upstream.status, headers });
}
