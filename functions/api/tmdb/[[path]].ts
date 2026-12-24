import { handleTmdbProxy } from "../../../src/services/tmdb-proxy.ts";

type PagesEnvironment = {
  TMDB_READ_ACCESS_TOKEN?: string;
};

type PagesRequestContext = {
  request: Request;
  env: PagesEnvironment;
};

export function onRequest({
  request,
  env,
}: PagesRequestContext): Promise<Response> {
  return handleTmdbProxy(request, env.TMDB_READ_ACCESS_TOKEN);
}
