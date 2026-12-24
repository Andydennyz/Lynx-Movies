import { onRequest as __api_tmdb___path___ts_onRequest } from "C:\\Users\\AndyDennis\\MD Movies\\functions\\api\\tmdb\\[[path]].ts"

export const routes = [
    {
      routePath: "/api/tmdb/:path*",
      mountPath: "/api/tmdb",
      method: "",
      middlewares: [],
      modules: [__api_tmdb___path___ts_onRequest],
    },
  ]