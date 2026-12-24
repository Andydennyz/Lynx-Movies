import { handleTasteDiveProxy } from "../../src/services/tastedive-proxy.ts";

type PagesEnvironment = {
  TASTEDIVE_API_KEY?: string;
};

type PagesRequestContext = {
  request: Request;
  env: PagesEnvironment;
};

export function onRequest({
  request,
  env,
}: PagesRequestContext): Promise<Response> {
  return handleTasteDiveProxy(request, env.TASTEDIVE_API_KEY);
}
