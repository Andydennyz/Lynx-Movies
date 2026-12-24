import { handleWatchmodeProxy } from "../../../src/services/watchmode-proxy.ts";

type PagesEnvironment = {
  WATCHMODE_API_KEY?: string;
};

type PagesRequestContext = {
  request: Request;
  env: PagesEnvironment;
};

export function onRequest({
  request,
  env,
}: PagesRequestContext): Promise<Response> {
  return handleWatchmodeProxy(request, env.WATCHMODE_API_KEY);
}
