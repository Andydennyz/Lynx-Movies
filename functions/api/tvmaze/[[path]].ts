import { handleTvmazeProxy } from "../../../src/services/tvmaze-proxy.ts";

type PagesRequestContext = {
  request: Request;
};

export function onRequest({ request }: PagesRequestContext): Promise<Response> {
  return handleTvmazeProxy(request);
}
