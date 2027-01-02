# Sécurité : accès et OWASP Top 10

Revue du 1er janvier 2027 (#76), à refaire avant l'ouverture de l'inscription (#47). Elle couvre `apps/api`, `apps/web` et la stack de production ; `apps/ai` n'est pas déployé (ADR 0004).

## Qui accède à quoi

Une route de Nest exige une session, sauf si son contrôleur porte `@AllowAnonymous()`. Il n'y a ni rôle ni compte administrateur : une personne connectée n'a de droits que sur ce qui lui appartient.

`apps/api/test/integration/access.test.ts` appelle sans session toutes les routes montées et compare le résultat à une liste. Une route ajoutée fait échouer ce test tant qu'elle n'y est pas déclarée ; la déclarer aussi ici.

### API

| Route | Accès | Règle |
| --- | --- | --- |
| `GET /api` | Session | Sert de sonde de vie : le 401 prouve que l'API répond |
| `GET /api/cards` | Public | Catalogue |
| `GET /api/cards/names` | Public | Catalogue |
| `GET /api/cards/:code` | Public | Catalogue |
| `GET /api/products` | Public | Catalogue |
| `GET /api/types` | Public | Catalogue |
| `GET /api/users/me` | Session | Soi-même : l'identifiant vient de la session |
| `GET /api/decks` | Session | Ses decks seulement, même si d'autres sont publics |
| `POST /api/decks` | Session | Le propriétaire est la personne connectée, quoi que dise le corps |
| `GET /api/decks/:id` | Session | Son deck, ou un deck public. Le nom du propriétaire n'est pas renvoyé |
| `PUT /api/decks/:id` | Session | Son deck seulement |
| `DELETE /api/decks/:id` | Session | Son deck seulement |
| `GET /images/*` | Public | Images des cartes, hors de Nest et sans limite de débit |
| `/api/docs`, `/api/docs-json`, `/api/docs-yaml` | Public | Swagger, absent quand `NODE_ENV=production` |

Le deck privé d'un autre répond 404, comme un deck inexistant : la réponse ne dit pas qu'il existe.

### Authentification (Better Auth, sous `/api/auth`)

| Route | Accès | Règle |
| --- | --- | --- |
| `POST /sign-up/email` | Public, adresses invitées seulement en production | 403 si l'adresse n'est pas invitée. Invitée, même réponse qu'elle ait déjà un compte ou non |
| `POST /sign-in/email` | Public | Refusé tant que l'adresse n'est pas vérifiée |
| `POST /sign-out` | Public | N'agit que sur la session du cookie |
| `GET /get-session` | Public | Rend la session du cookie, ou rien |
| `POST /send-verification-email` | Public | Même réponse que l'adresse existe ou non |
| `GET /verify-email` | Jeton reçu par e-mail | Valable une heure |
| `POST /request-password-reset` | Public | Même réponse que l'adresse existe ou non |
| `GET /reset-password/:token`, `POST /reset-password` | Jeton reçu par e-mail | Valable une heure ; ferme toutes les sessions |
| `POST /delete-user` | Session et mot de passe | Efface aussi ses sessions, ses decks et son invitation |
| `GET /callback/:id` | Public | Sans effet : aucun fournisseur externe n'est configuré |
| `GET /ok`, `GET /error` | Public | État et page d'erreur, sans donnée |

Toutes les autres routes de Better Auth répondent 404 (`CLOSED_PATHS` dans `src/auth/auth.ts`), car le front ne les appelle pas. `verify-password`, par exemple, permettait d'essayer des mots de passe à volonté à qui tenait une session.

### Qui peut créer un compte

En production, seules les adresses de la liste d'invitation (`SIGNUP_MODE`, voir le README). La liste vit dans la table `Invitation` et ne se modifie que par la commande `invite`, lancée sur le serveur (`sudo rayway invite`) : aucune route de l'API ne la lit ni ne l'écrit. Sans réglage, la production est fermée, et une valeur inconnue arrête le démarrage (`load-env.spec.ts`). Le refus et l'acceptation sont vérifiés par `signup-invitations.test.ts`.

- Accepté : le refus dit qu'une adresse n'est pas invitée. Il ne dit pas si elle a un compte, et l'inscription reste limitée en débit.
- Retirer une adresse ne ferme ni le compte ni ses sessions.
- Supprimer son compte retire son adresse de la liste (`signup-invitations.test.ts`).

### Sur le serveur

| Qui | Peut |
| --- | --- |
| Compte d'administration (`sudo`) | Tout |
| Compte `deploy` | Lancer en root `/usr/local/sbin/deploy <commit>`, rien d'autre (`deploy/sudoers`) |

`deploy` n'accepte qu'un hachage complet de commit, présent dans `main`. Le compte n'est ni dans `sudo` ni dans `docker`, et ne peut modifier ni les scripts, ni le clone, ni `.env.prod` (`deploy/test.sh`, lancé par la CI). Procédure : [deploiement.md](deploiement.md).

- Accepté : le commit déployé fournit `docker-compose.prod.yml`, que root exécute. Qui fusionne dans `main` commande donc le serveur : la protection de `main` est la barrière.

### Front

`/account` et les pages de decks renvoient vers la connexion sans session. C'est un confort d'affichage : la protection est celle de l'API.

## OWASP Top 10:2025

Référence : [top10.owasp.org/2025](https://top10.owasp.org/2025). « Reste » liste ce qui n'est pas fait, avec son ticket.

### A01 Contrôle d'accès défaillant

- Accès refusé par défaut, liste des routes vérifiée par `access.test.ts`.
- Propriété d'un deck vérifiée à la lecture, à la modification et à la suppression (`decks*.test.ts`).
- CORS n'autorise que `WEB_ORIGIN`. Cookie de session en `SameSite=Lax`, et Better Auth refuse une origine inconnue (`auth.test.ts`).
- Requêtes parties du serveur (SSRF) : seule l'ingestion en fait, à la main. Les images ne se téléchargent qu'en HTTPS depuis `onepiece-cardgame.com` (`parser.spec.ts`).

### A02 Mauvaise configuration

- L'API refuse de démarrer s'il manque une variable obligatoire (`load-env.spec.ts`).
- `helmet` sur l'API, CSP et HSTS sur la page (`deploy/Caddyfile`). Swagger coupé en production (`security.test.ts`).
- Seul Caddy publie des ports. Postgres est sur un réseau interne. L'API et le front tournent sans être root.
- Accepté : la CSP permet les styles en ligne, que les composants posent. Les scripts en ligne restent interdits.
- Accepté : le Postgres de développement (`docker-compose.yml`) écoute sur le réseau local avec un mot de passe connu. Il ne sert jamais en production.
- Reste : durcissement du serveur (#45), contrôle des en-têtes et des ports vus de l'extérieur (#47).

### A03 Chaîne d'approvisionnement logicielle

- Versions figées par `package-lock.json`, installées avec `npm ci`.
- Le serveur ne construit rien : il tire de GHCR les images construites par la CI (ADR 0002).
- `npm audit`, CodeQL et gitleaks sur chaque PR et chaque semaine (`securite.yml`). Dependabot suit npm, pip, les actions, Compose et les Dockerfiles, et alerte sur les failles connues.
- Trivy analyse les images de l'API et du front sur chaque PR et chaque semaine : une faille critique qui a un correctif fait échouer. Les exceptions sont écrites dans `.trivyignore.yaml`, avec leur raison.
- Accepté : les failles critiques sans correctif et les failles élevées ne bloquent pas.
- Accepté : les actions GitHub sont désignées par version, pas par empreinte. Toutes viennent de GitHub.
- Reste : failles modérées de `@nestjs/cli`, outil de développement absent de la production (#86).

### A04 Défaillances cryptographiques

- HTTPS par Caddy, certificat automatique, HSTS d'un an.
- Mots de passe hachés avec scrypt par Better Auth. Cookie de session signé, `HttpOnly`, et `Secure` dès que `BETTER_AUTH_URL` est en HTTPS.
- Secrets hors du dépôt, historique compris (gitleaks). GitHub refuse un envoi qui contient un secret reconnu.
- Accepté : les jetons de session sont en clair en base. Qui lit la base lit déjà tout le reste.
- Reste : sauvegardes chiffrées (#46).

### A05 Injection

- SQL : tout passe par Prisma. La seule requête brute (`ingestion/official/sync.ts`) est paramétrée.
- Entrées : `ValidationPipe` retire les champs inconnus. Textes, listes et nombres sont bornés (`src/common/limits.ts`, `input-limits.test.ts`).
- XSS : React échappe les textes, et l'effet des cartes est rendu en éléments, pas en HTML. Le seul `dangerouslySetInnerHTML` (`ui/chart.tsx`) ne reçoit que des couleurs écrites dans le code. La CSP sert de seconde barrière.
- E-mails en texte brut, sans donnée saisie par la personne.
- Commandes : `git` est lancé sans shell.

### A06 Conception non sécurisée

- Débit limité par adresse IP réelle, même derrière le proxy : 300 requêtes par 10 s et par route, 3 par 10 s sur la connexion, l'inscription et la suppression de compte, 3 par minute sur les envois d'e-mails (`rate-limit*.test.ts`).
- L'inscription, la connexion et l'oubli de mot de passe ne disent pas si une adresse a un compte (`emails.test.ts`).
- Accepté : les compteurs sont en mémoire. Ils repartent de zéro au redémarrage, et il n'y a qu'une instance (ADR 0001).
- Reste : aucun plafond de decks par compte (#121).

### A07 Défaillances d'authentification

- Adresse vérifiée avant toute connexion. Mot de passe de 8 caractères au moins.
- Session de 7 jours, gardée en base : la déconnexion et la réinitialisation du mot de passe la ferment aussitôt.
- Accepté : pas de double authentification. Un compte ne contient que des decks et une adresse e-mail.
- Reste : un mot de passe déjà compromis est accepté (#120).

### A08 Défaillances d'intégrité des logiciels ou des données

- `main` est protégée : rien n'y entre sans que les tests (`api`, `web`), les parcours de bout en bout (`e2e`) et les analyses de sécurité (`npm audit`, gitleaks, CodeQL, Trivy) soient verts.
- Les images ne sont publiées que depuis `main`, après la réussite de `api`, `web` et `e2e`, et portent le hachage complet de leur commit. Seul le job de publication (`ci.yml`) peut écrire dans les paquets.
- Accepté : l'image publiée est reconstruite à partir du même commit, ce n'est pas l'exemplaire qu'ont vu `e2e` et Trivy. La publication n'attend pas non plus les analyses de `securite.yml`, déjà exigées sur la PR.
- Les cartes viennent d'un dépôt tiers. Un identifiant ou une adresse d'image inattendus font rejeter la carte : un fichier piégé ne peut pas écrire hors du dossier d'images (`parser.spec.ts`).
- Accepté : les textes de ce dépôt ne sont pas vérifiés. Une valeur fausse s'afficherait, sans pouvoir s'exécuter.

### A09 Journalisation et alertes insuffisantes

- Les erreurs de l'API et les échecs d'envoi d'e-mail sont écrits dans la sortie du conteneur, l'ingestion en JSON.
- En production, les liens envoyés par e-mail n'y figurent pas : ils ne s'écrivent dans la console que sans `SMTP_URL`, obligatoire en production.
- Reste : connexions refusées sans adresse IP, 429 et suppressions de compte sans trace (#119) ; alertes et rotation des journaux (#46).

### A10 Mauvaise gestion des cas exceptionnels

- Une entrée aberrante répond 400, pas 500 (`input-limits.test.ts`). Une erreur imprévue répond « Internal server error », sans détail.
- Une image absente ne révèle plus le chemin du serveur (`security.test.ts`).
- En cas de doute, l'accès est refusé : configuration incomplète, session illisible ou deck introuvable.
- L'écriture d'un deck est une transaction : un échec laisse l'ancien intact (`decks-update.test.ts`).
