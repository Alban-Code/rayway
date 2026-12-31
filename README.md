# Rayway

Application One Piece TCG — monorepo npm workspaces avec :

- `apps/api` — API REST NestJS + PostgreSQL via Prisma
- `apps/web` — Frontend React 19 + Vite

## Prérequis

- Node.js 22.22.1+ (la CI tourne en 24)
- PostgreSQL en local

## Installation

```bash
npm install
```

## Configuration

Crée le fichier `apps/api/.env` avec le contenu suivant (adapte les identifiants si besoin) :

```env
DATABASE_URL="postgresql://<user>:<password>@localhost:5432/onepiecetcg-db?schema=public"
BETTER_AUTH_SECRET="<openssl rand -base64 32>"
BETTER_AUTH_URL="http://localhost:3000"
WEB_ORIGIN="http://localhost:5173"
IMAGE_STORAGE_PATH="storage"
IMAGE_BASE_URL="http://localhost:3000/images"
```

| Variable | Rôle |
| --- | --- |
| `DATABASE_URL` | Base PostgreSQL |
| `BETTER_AUTH_SECRET` | Clé qui signe les sessions (32 caractères au moins) |
| `BETTER_AUTH_URL` | URL publique de l'API |
| `WEB_ORIGIN` | Origine du front, seule autorisée par CORS et Better Auth |
| `IMAGE_STORAGE_PATH` | Dossier des images de cartes |
| `IMAGE_BASE_URL` | URL publique sous laquelle ces images sont servies |

Toutes sont obligatoires : l'API refuse de démarrer s'il en manque une. `PORT` est facultatif (3000 par défaut). En production, définir aussi `NODE_ENV=production` : sans elle, Swagger (`/api/docs`) reste exposé et la connexion n'est pas limitée en débit.

`TRUSTED_PROXY_HOPS` (facultatif, 0 par défaut) est le nombre de proxys inverses placés devant l'API : 1 derrière Caddy. La limitation de débit compte par adresse de client. Trop bas, tous les visiteurs partagent un même compteur ; trop haut, un en-tête `X-Forwarded-For` forgé contourne la limite. Derrière un proxy, le port de l'API ne doit pas être joignable directement.

Ce fichier est ignoré par git — ne jamais le committer.

Pour générer un `BETTER_AUTH_SECRET` valide (≥ 32 caractères) :

```bash
openssl rand -base64 32
```

## Base de données

Depuis `apps/api`, applique les migrations et génère le client Prisma :

```bash
cd apps/api
npx prisma migrate dev
npx prisma generate
```

## Lancer le projet

Tout d'un coup (Windows, Docker Desktop lancé) : Postgres, puis l'API et le front, chacun dans sa fenêtre.

```powershell
.\scripts\dev.ps1                # démarrer
.\scripts\dev.ps1 restart        # relancer API + front
.\scripts\dev.ps1 stop           # fermer API + front
.\scripts\dev.ps1 stop -Db       # fermer aussi Postgres
```

Depuis Git Bash : `./scripts/dev.sh` accepte les mêmes arguments (`restart`, `stop`, `stop -Db`).

Ou séparément, depuis la racine du repo :

```bash
# API (port 3000 par défaut)
npm run dev:api

# Frontend (port 5173 par défaut)
npm run dev:web
```

## Images de production

Elles se construisent depuis la racine du dépôt :

```bash
docker build -f apps/api/Dockerfile -t rayway-api .
docker build -f apps/web/Dockerfile -t rayway-web .
```

L'image de l'API attend les variables ci-dessus, sauf `IMAGE_STORAGE_PATH` (`/data/images`, à monter en volume). `NODE_ENV=production` y est déjà. La même image sert aux commandes ponctuelles :

```bash
npm run migrate:prod       # applique les migrations
npm run ingest:punk:prod   # ingestion des cartes, sur le build
```

L'image du front sert les fichiers statiques sur le port 8080. Elle ne connaît pas le domaine : un proxy placé devant doit envoyer `/api` et `/images` vers l'API et le reste vers elle. L'API reçoit alors la même adresse dans `BETTER_AUTH_URL` et `WEB_ORIGIN`, et `IMAGE_BASE_URL=/images`.
