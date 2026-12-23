# A multi-stage Dockerfile to build React Frontend application using Node.js and serving it static production files using Nginx.
# Build our React Frontend appicaton using Node.js


FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

#serve the React static production files using Nginx
FROM nginx:alpine AS production

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80