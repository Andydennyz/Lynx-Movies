FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_HERCULES_WEBSITE_ID
ARG VITE_API_BASE_URL
ARG VITE_CONVEX_URL
ARG VITE_HERCULES_OIDC_AUTHORITY
ARG VITE_HERCULES_OIDC_CLIENT_ID
ARG VITE_HERCULES_OIDC_PROMPT
ARG VITE_HERCULES_OIDC_RESPONSE_TYPE
ARG VITE_HERCULES_OIDC_SCOPE
ARG VITE_HERCULES_OIDC_REDIRECT_URI

RUN npm run build

FROM nginxinc/nginx-unprivileged:alpine AS production

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1:8080/healthz || exit 1
