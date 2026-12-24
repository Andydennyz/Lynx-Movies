const TVMAZE_API_ORIGIN = "https://api.tvmaze.com";

type Fetcher = (request: Request, init?: RequestInit) => Promise<Response>;

function jsonError(message: string, status: number): Response {
  return Response.json({ error: message }, { status });
}

export async function handleTvmazeProxy(
  request: Request,
  fetcher: Fetcher = fetch,
): Promise<Response> {
  if (request.method !== "GET") {
    return jsonError("Only GET requests are supported.", 405);
  }

  const requestUrl = new URL(request.url);
  let upstreamUrl: URL;
  if (requestUrl.pathname === "/api/tvmaze/search") {
    const title = requestUrl.searchParams.get("title")?.trim();
    const imdbId = requestUrl.searchParams.get("imdb_id") ?? "";
    if (!title || title.length > 200 || !/^tt\d{7,10}$/.test(imdbId)) {
      return jsonError("A valid title and IMDb ID are required.", 400);
    }

    upstreamUrl = new URL("/search/shows", TVMAZE_API_ORIGIN);
    upstreamUrl.searchParams.set("q", title);
  } else {
    const match = /^\/api\/tvmaze\/shows\/([1-9]\d*)\/episodes$/.exec(
      requestUrl.pathname,
    );
    if (!match) return jsonError("Unknown TVmaze endpoint.", 404);
    upstreamUrl = new URL(`/shows/${match[1]}/episodes`, TVMAZE_API_ORIGIN);
  }

  const upstream = await fetcher(new Request(upstreamUrl), {
    signal: request.signal,
    headers: { Accept: "application/json" },
  });
  const headers = new Headers({
    "Content-Type": upstream.headers.get("Content-Type") ?? "application/json",
    "Cache-Control": upstream.ok
      ? "public, max-age=3600, s-maxage=3600"
      : "no-store",
  });

  return new Response(upstream.body, { status: upstream.status, headers });
}
