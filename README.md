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
`VITE_API_BASE_URL`, `VITE_CONVEX_URL`, `VITE_HERCULES_WEBSITE_ID`, and the
OIDC settings. OIDC authority and client ID can be left unset for a local
sample-data preview, but sign-in requires valid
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
