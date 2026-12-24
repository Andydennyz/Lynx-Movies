# ASTRID CINEMA

## Run with Docker Compose

The production image builds the Vite app and serves it with unprivileged Nginx.
From the project root, run:

```sh
docker compose --env-file .env.local up --build -d
```

Open [http://localhost:8080](http://localhost:8080). Compose uses port `8080`
by default; set `PORT` in the env file to change the host port. To stop the
container, run:

```sh
docker compose down
```

The Compose file forwards the app's public Vite settings, including
`VITE_CONVEX_URL`, `VITE_HERCULES_WEBSITE_ID`, and the OIDC settings. Sign-in
requires valid
`VITE_HERCULES_OIDC_AUTHORITY` and `VITE_HERCULES_OIDC_CLIENT_ID` values.
Register the redirect URI (default
`http://localhost:8080/auth/callback`) with your identity provider. For
deployments on another hostname, set `VITE_HERCULES_OIDC_REDIRECT_URI` to the
registered public URL.

Vite settings are compiled into the static frontend at image-build time. Rebuild
the image after changing them. Only pass public frontend configuration through
`VITE_*` variables; never put secret credentials in frontend settings. The
Compose setup serves the frontend only and does not start a Convex backend.
Configure `VITE_CONVEX_URL` to an endpoint reachable by users' browsers when
using Convex.

## TMDB catalog

The catalog, search, title details, artwork, genres, and trailers come from
TMDB. TMDB does not provide full-length movie or episode streams; add a
separate playback provider to enable watching. The title page uses TasteDive
for similar-title recommendations and TMDB search to resolve them to catalog
titles, with a TMDB similar-titles fallback if TasteDive is unavailable.
Additional TMDB recommendation pages load as you scroll the title-page carousel.

For Cloudflare Pages, set `TMDB_READ_ACCESS_TOKEN` and `TASTEDIVE_API_KEY` as
**secrets** under the Pages project's Settings → Variables and Secrets. The
`functions/` routes proxy requests to these services, keeping their credentials
out of the browser bundle. Do not set either as a `VITE_*` variable. Pages
deploys the `functions/` directory alongside the static `dist/` build.

The title page also shows US streaming availability from Watchmode. Set
`WATCHMODE_API_KEY` as a secret in Cloudflare Pages and in local runtime
configuration; Watchmode requests run through a server-side proxy.

For TV series, the next listed episode is matched by IMDb ID and supplied by
TVmaze's public API. This does not use a TVmaze account key; the TVmaze user
API key is a private account credential and is not needed for public catalog
data. TVmaze data is licensed under CC BY-SA 4.0; the title page links to
TVmaze for attribution.

For local Pages Functions development, put the newly generated API credentials
in an ignored `.dev.vars` file:

```dotenv
TMDB_READ_ACCESS_TOKEN=replace-with-your-new-token
TASTEDIVE_API_KEY=replace-with-your-new-key
WATCHMODE_API_KEY=replace-with-your-new-key
```

Then run `npm run build` and `npx wrangler pages dev dist`. For the Docker
deployment, set both `TMDB_READ_ACCESS_TOKEN` and `TASTEDIVE_API_KEY` in the
ignored `.env.local` file. Also set `WATCHMODE_API_KEY` there; Compose passes
these only to the running Nginx container, not into the image. Keep
`.env.local` and `.dev.vars` out of source control.

This product uses the TMDB API but is not endorsed or certified by TMDB.
