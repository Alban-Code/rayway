# Image de production de l'API. Se construit depuis la racine du dépôt, où vit le verrou npm :
#   docker build -f apps/api/Dockerfile -t rayway-api .

# openssl : sans lui, Prisma choisit à l'installation un moteur de migration qui ne tourne pas ici.
FROM node:24-bookworm-slim AS base
RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app

# Les package.json seuls : l'installation reste en cache tant que les dépendances ne bougent pas.
FROM base AS manifestes
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/

FROM manifestes AS dependances
RUN npm ci --omit=dev --workspace=apps/api --include-workspace-root

FROM manifestes AS build
RUN npm ci --workspace=apps/api --include-workspace-root
COPY apps/api apps/api
WORKDIR /app/apps/api
RUN npx prisma generate && npm run build

FROM base
# git : l'ingestion clone le dépôt des cartes.
RUN apt-get update \
    && apt-get install -y --no-install-recommends git \
    && rm -rf /var/lib/apt/lists/*
# Dossier des images de cartes, à monter en volume. Créé ici pour que le volume appartienne à node.
RUN mkdir -p /data/images && chown node:node /data/images
ENV NODE_ENV=production IMAGE_STORAGE_PATH=/data/images

# Le code reste à root : le processus ne peut pas le modifier.
COPY --from=dependances /app ./
COPY --from=build /app/apps/api/dist apps/api/dist
# De quoi appliquer les migrations.
COPY apps/api/prisma.config.ts apps/api/
COPY apps/api/prisma/schema.prisma apps/api/prisma/
COPY apps/api/prisma/migrations apps/api/prisma/migrations

WORKDIR /app/apps/api
USER node
EXPOSE 3000
# node directement, sans npm : il reçoit les signaux d'arrêt.
CMD ["node", "dist/src/main"]
