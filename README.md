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

Toutes sont obligatoires : l'API refuse de démarrer s'il en manque une. `PORT` est facultatif (3000 par défaut), comme `SIGNUP_MODE` (voir [Inscription sur invitation](#inscription-sur-invitation)). En production, définir aussi `NODE_ENV=production` : sans elle, Swagger (`/api/docs`) reste exposé et la connexion n'est pas limitée en débit.

`TRUSTED_PROXY_HOPS` (facultatif, 0 par défaut) est le nombre de proxys inverses placés devant l'API : 1 derrière Caddy. La limitation de débit compte par adresse de client. Trop bas, tous les visiteurs partagent un même compteur ; trop haut, un en-tête `X-Forwarded-For` forgé contourne la limite. Derrière un proxy, le port de l'API ne doit pas être joignable directement.

Ce fichier est ignoré par git — ne jamais le committer.

### E-mails

Un compte ne peut se connecter qu'après avoir ouvert le lien reçu à son adresse. Les e-mails (vérification, mot de passe oublié) partent en SMTP :

| Variable | Rôle |
| --- | --- |
| `SMTP_URL` | Serveur d'envoi, identifiants compris : `smtps://<identifiant>:<clé>@<hôte>:465` |
| `MAIL_FROM` | Expéditeur, par exemple `Rayway <ne-pas-repondre@rayway.fr>` |

En local, les deux peuvent manquer : chaque e-mail, lien compris, s'écrit alors dans la console de l'API. En production (`NODE_ENV=production`), elles sont obligatoires.

Mise en service, à faire une fois :

1. Créer un compte chez un service d'envoi transactionnel à palier gratuit proposant le SMTP (Brevo, Resend…).
2. Y déclarer le domaine d'envoi, puis poser chez le registraire les enregistrements DNS qu'il indique (SPF et DKIM).
3. Attendre que le service les affiche comme validés.
4. Renseigner `SMTP_URL` et `MAIL_FROM` dans les secrets de production.

Les comptes inscrits avant la vérification ne sont pas marqués vérifiés : à leur prochaine connexion, ils reçoivent le lien comme un compte neuf. La migration `close_unverified_sessions` ferme leurs sessions ouvertes, pour que cette connexion ait lieu.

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

## Inscription sur invitation

En production, seules les adresses invitées peuvent créer un compte ; en développement, l'inscription est ouverte. `SIGNUP_MODE` (facultatif) permet de choisir : `invite` ou `open`. Absente, elle vaut `invite` quand `NODE_ENV=production`, `open` sinon ; toute autre valeur arrête le démarrage. Dans la stack Compose, elle se lit dans `.env.prod` : pour ouvrir l'inscription à tout le monde, y écrire `SIGNUP_MODE=open`, puis relancer la stack (`up -d`).

La liste vit en base : un changement prend effet aussitôt, sans redémarrage. La casse et les espaces autour d'une adresse ne comptent pas. Une liste vide ne laisse entrer personne, la [stack complète en local](#stack-complète-en-local) comprise. Sur le serveur : `sudo rayway invite add|remove <adresse>` ou `sudo rayway invite list` (voir [Déploiement](docs/deploiement.md)). Sur un essai en local de la stack, après les [migrations](#migrations-et-ingestion) :

```bash
docker compose --env-file .env.prod -f docker-compose.prod.yml -f docker-compose.local.yml run --rm api npm run invite:prod -- add <adresse>
docker compose --env-file .env.prod -f docker-compose.prod.yml -f docker-compose.local.yml run --rm api npm run invite:prod -- remove <adresse>
docker compose --env-file .env.prod -f docker-compose.prod.yml -f docker-compose.local.yml run --rm api npm run invite:prod -- list
```

En développement, les mêmes commandes se lancent depuis `apps/api` avec `npm run invite -- …` ; la liste ne sert qu'avec `SIGNUP_MODE=invite` dans `apps/api/.env`.

Retirer une adresse empêche une nouvelle inscription. Un compte déjà créé reste, et peut toujours se connecter.

Supprimer son compte retire aussi l'adresse de la liste : pour revenir, il faut être invité de nouveau. À l'ouverture de l'inscription (`SIGNUP_MODE=open`), vider la liste avec `remove` : la page de confidentialité le promet.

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

Chaque commit de `main` dont les vérifications `api`, `web` et `e2e` réussissent donne deux images, publiées par la CI sur GHCR et étiquetées avec le hachage complet du commit :

- `ghcr.io/alban-code/rayway-api:<commit>`
- `ghcr.io/alban-code/rayway-web:<commit>`

Le serveur ne construit rien (ADR 0002) : `docker-compose.prod.yml` tire les images du commit nommé par `IMAGE_TAG`, que `deploy` écrit dans `.env.prod`.

Mise en ligne, mise à jour et retour en arrière : [docs/deploiement.md](docs/deploiement.md).

À faire une fois, à la main, après la première publication : rendre les deux paquets publics. Sur GitHub, dans les réglages de [rayway-api](https://github.com/users/Alban-Code/packages/container/rayway-api/settings) puis de [rayway-web](https://github.com/users/Alban-Code/packages/container/rayway-web/settings) : « Change visibility », « Public ». Un `docker pull` sans connexion doit alors réussir.

Pour les construire soi-même, depuis la racine du dépôt :

```bash
docker build -f apps/api/Dockerfile -t rayway-api .
docker build -f apps/web/Dockerfile -t rayway-web .
```

L'image de l'API attend les variables ci-dessus, sauf `IMAGE_STORAGE_PATH` (`/data/images`, à monter en volume). `NODE_ENV=production` y est déjà. La même image sert aux commandes ponctuelles :

```bash
npm run migrate:prod       # applique les migrations
npm run ingest:punk:prod   # ingestion des cartes, sur le build
```

Depuis la stack Compose : voir [Migrations et ingestion](#migrations-et-ingestion).

### Stack complète en local

`docker-compose.prod.yml` lance Caddy, l'API, le front et Postgres. `docker-compose.local.yml` construit les images depuis les sources, à la place de celles de GHCR, et y ajoute Mailpit, qui reçoit les e-mails (http://localhost:8025). La base de développement n'est pas touchée.

Copier `.env.prod.example` en `.env.prod`, remplir les deux secrets, puis :

```bash
docker compose --env-file .env.prod -f docker-compose.prod.yml -f docker-compose.local.yml up --build -d --wait
```

Le site répond sur http://localhost (les ports 80 et 443 doivent être libres). Comme en production, l'inscription y est [sur invitation](#inscription-sur-invitation).

### Migrations et ingestion

Ce sont des commandes ponctuelles : chacune tourne dans un conteneur `api` jetable (`run --rm`), qui démarre Postgres s'il est arrêté. La première fois, créer les tables puis charger les cartes (long : les images pèsent environ 2 Go) :

```bash
docker compose --env-file .env.prod -f docker-compose.prod.yml -f docker-compose.local.yml run --rm api npm run migrate:prod
docker compose --env-file .env.prod -f docker-compose.prod.yml -f docker-compose.local.yml run --rm api npm run ingest:punk:prod
```

Ces commandes sont celles d'un essai en local. Sur le serveur, `deploy` applique les migrations, et l'ingestion est décrite dans [docs/deploiement.md](docs/deploiement.md#6-ingestion-des-cartes).

Les relancer ensuite est sans risque : seules les migrations en attente et les cartes modifiées dans le dépôt source sont traitées.

Si des images manquent (volume perdu, téléchargement échoué), forcer une ingestion complète : tout le catalogue est relu et les images absentes sont retéléchargées.

```bash
docker compose --env-file .env.prod -f docker-compose.prod.yml -f docker-compose.local.yml run --rm api npm run ingest:punk:prod -- --force
```

Les `--` sont nécessaires : sans eux, npm garde `--force` pour lui et l'ingestion reste ordinaire. Une image qui échoue n'arrête pas l'ingestion : elle est signalée dans la sortie par `image_download_failed`.

Pour arrêter, reprendre les deux mêmes fichiers `-f` et remplacer `up …` par `down` : les données restent ; `down -v` les efface.

La CSP de la page est dans `deploy/Caddyfile` : une nouvelle ressource externe (police, script, image) doit y être ajoutée, sinon le navigateur la bloque.

### Les images seules

L'image du front sert les fichiers statiques sur le port 8080. Elle ne connaît pas le domaine : un proxy placé devant doit envoyer `/api` et `/images` vers l'API et le reste vers elle. L'API reçoit alors la même adresse dans `BETTER_AUTH_URL` et `WEB_ORIGIN`, et `IMAGE_BASE_URL=/images`.

## Tests de bout en bout

Playwright rejoue les parcours critiques (inscription, connexion, construction d'un deck) dans un navigateur, contre la stack de production. Docker doit tourner et les ports 80, 443 et 8025 être libres : arrêter d'abord un essai de la [stack complète](#stack-complète-en-local).

```bash
npx playwright install chromium   # une fois
npm run test:e2e
```

La commande construit les images, monte une stack à part (projet `rayway-e2e`, sa propre base, un petit jeu de cartes inventées) puis la supprime. Ni punk-records ni les sites d'images ne sont sollicités.

| Variable | Effet |
| --- | --- |
| `E2E_BROWSER_CHANNEL=chrome` | Prend le Chrome installé, sans télécharger de navigateur |
| `E2E_KEEP_STACK=1` | Laisse la stack tourner après les tests, pour l'examiner sur http://localhost ; `npm run e2e:compose -- down --volumes` la supprime |
