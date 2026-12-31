# Image de production du front. Se construit depuis la racine du dépôt, où vit le verrou npm :
#   docker build -f apps/web/Dockerfile -t rayway-web .

FROM node:24-bookworm-slim AS build
WORKDIR /app
# Les package.json seuls : l'installation reste en cache tant que les dépendances ne bougent pas.
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci --workspace=apps/web --include-workspace-root
COPY apps/web apps/web
# Sans VITE_API_URL : le front appelle l'API à sa propre adresse.
RUN npm run build --workspace=apps/web

FROM caddy:2-alpine
COPY apps/web/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/apps/web/dist /srv
USER 1000:1000
EXPOSE 8080
