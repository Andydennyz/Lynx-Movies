const TASTEDIVE_API_ORIGIN = "https://tastedive.com/api/similar";

type Fetcher = (request: Request, init?: RequestInit) => Promise<Response>;

function jsonError(message: string, status: number): Response {
  return Response.json({ error: message }, { status });
}

export async function handleTasteDiveProxy(
  request: Request,
  apiKey: string | undefined,
  fetcher: Fetcher = fetch,
): Promise<Response> {
  if (request.method !== "GET") {
    return jsonError("Only GET requests are supported.", 405);
  }

  const requestUrl = new URL(request.url);
  if (requestUrl.pathname !== "/api/tastedive") {
    return jsonError("Unknown TasteDive endpoint.", 404);
  }

  const title = requestUrl.searchParams.get("title")?.trim();
  const type = requestUrl.searchParams.get("type");
  if (!title || title.length > 200 || (type !== "movie" && type !== "show")) {
    return jsonError("A valid title and media type are required.", 400);
  }
  if (!apiKey) {
    return jsonError("TasteDive is not configured on the server.", 503);
  }

  const upstreamUrl = new URL(TASTEDIVE_API_ORIGIN);
  upstreamUrl.searchParams.set("q", `${type}:${title}`);
  upstreamUrl.searchParams.set("type", type);
  upstreamUrl.searchParams.set("limit", "10");
  upstreamUrl.searchParams.set("info", "0");
  upstreamUrl.searchParams.set("k", apiKey);

  const upstream = await fetcher(new Request(upstreamUrl), {
    signal: request.signal,
    headers: { Accept: "application/json" },
  });
  const headers = new Headers({
    "Content-Type": upstream.headers.get("Content-Type") ?? "application/json",
    "Cache-Control": upstream.ok
      ? "public, max-age=60, s-maxage=300"
      : "no-store",
  });

  return new Response(upstream.body, { status: upstream.status, headers });
}
