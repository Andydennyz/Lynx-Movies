const TMDB_API_ORIGIN = "https://api.themoviedb.org/3";
const ALLOWED_QUERY_PARAMETERS = new Set([
  "query",
  "page",
  "language",
  "include_adult",
  "sort_by",
  "with_genres",
  "with_original_language",
  "vote_average.gte",
  "primary_release_date.gte",
  "primary_release_date.lte",
  "first_air_date.gte",
  "first_air_date.lte",
  "with_status",
]);

type Fetcher = (request: Request, init?: RequestInit) => Promise<Response>;

function isAllowedPath(path: string): boolean {
  return (
    /^(trending\/all\/(day|week)|movie\/(popular|now_playing)|tv\/(popular|on_the_air)|genre\/(movie|tv)\/list|search\/multi|discover\/(movie|tv))$/.test(
      path,
    ) ||
    /^(movie|tv)\/\d+(\/(credits|videos|similar))?$/.test(path) ||
    /^tv\/\d+\/external_ids$/.test(path) ||
    /^tv\/\d+\/season\/\d+$/.test(path)
  );
}

function jsonError(message: string, status: number): Response {
  return Response.json({ error: message }, { status });
}

export async function handleTmdbProxy(
  request: Request,
  accessToken: string | undefined,
  fetcher: Fetcher = fetch,
): Promise<Response> {
  if (request.method !== "GET") {
    return jsonError("Only GET requests are supported.", 405);
  }

  const requestUrl = new URL(request.url);
  const prefix = "/api/tmdb/";
  if (!requestUrl.pathname.startsWith(prefix)) {
    return jsonError("Unknown TMDB endpoint.", 404);
  }

  let path: string;
  try {
    path = requestUrl.pathname
      .slice(prefix.length)
      .split("/")
      .map(decodeURIComponent)
      .join("/");
  } catch {
    return jsonError("Invalid TMDB endpoint.", 400);
  }
  if (!isAllowedPath(path)) {
    return jsonError("TMDB endpoint is not allowed.", 404);
  }
  if (!accessToken) {
    return jsonError("TMDB is not configured on the server.", 503);
  }

  const upstreamUrl = new URL(`${TMDB_API_ORIGIN}/${path}`);
  for (const [key, value] of requestUrl.searchParams) {
    if (ALLOWED_QUERY_PARAMETERS.has(key) && value.length <= 500) {
      upstreamUrl.searchParams.set(key, value);
    }
  }
  if (
    (path.startsWith("discover/") || path === "search/multi") &&
    !upstreamUrl.searchParams.has("include_adult")
  ) {
    upstreamUrl.searchParams.set("include_adult", "false");
  }

  const upstream = await fetcher(new Request(upstreamUrl), {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });
  const headers = new Headers({
    "Content-Type": upstream.headers.get("Content-Type") ?? "application/json",
    "Cache-Control": upstream.ok
      ? "public, max-age=60, s-maxage=300"
      : "no-store",
  });

  return new Response(upstream.body, { status: upstream.status, headers });
}
