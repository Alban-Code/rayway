# Roadmap : mise en ligne de Rayway

Objectif : un site accessible sur internet, déployé automatiquement, aussi sûr que possible, et dont on comprend chaque brique. Rien n'est exposé avant la fin de la phase 4 ; l'inscription publique n'ouvre qu'à la phase 6.

Décisions d'architecture : [docs/adr](adr/). Périmètre : `apps/api`, `apps/web` et Postgres (`apps/ai` reste hors déploiement, voir ADR 0004).

## État de départ

- Aucune CI, aucun Dockerfile, aucun reverse proxy. `docker-compose.yml` ne lance que Postgres.
- Tests : uniquement des specs unitaires (API, web, Python). Aucun test contre une vraie base ni un vrai navigateur.
- `main.ts` et `auth.ts` écrivent `http://localhost:5173` en dur (CORS, `trustedOrigins`).
- Ni `helmet` ni rate limiting. Swagger est exposé sur `/api/docs`.
- Auth e-mail + mot de passe, `requireEmailVerification: false`, aucun envoi de mail.
- Le front lit `VITE_API_URL` au build. L'ingestion télécharge les images de cartes (environ 2 Go) et l'API les sert sur `/images`.

## Phase 1 : CI et filet de tests d'intégration

Livrer : un workflow GitHub Actions qui s'exécute à chaque PR.

- Lint, build et tests unitaires de `apps/api` et `apps/web`.
- Tests d'intégration de l'API contre un vrai Postgres (service container), migrations appliquées : requêtes HTTP réelles à travers routes, auth et Prisma.
- Tests d'autorisation : l'anonyme est refusé sur les routes protégées ; un utilisateur ne lit ni ne modifie le deck d'un autre.
- Protection de `main` : merge seulement si la CI est verte.

Sortie : une PR qui casse l'autorisation ou une migration est rouge.

## Phase 2 : durcissement de l'application (premier audit)

Premier passage de l'audit, couches application et dépendances, puis correction.

- Configuration par variables d'environnement : origines CORS et `trustedOrigins`, URL publique, plus de `localhost` en dur.
- `helmet` sur les réponses de l'API.
- Limitation de débit : celle de Better Auth (active en production) à tester et régler, à compléter hors auth.
- Swagger désactivé en production.
- Achat du nom de domaine, nécessaire à l'envoi d'e-mails.
- Vérification d'e-mail et réinitialisation du mot de passe : service d'envoi transactionnel à palier gratuit, SPF et DKIM sur le domaine.
- Suppression de compte et des données associées ; page de confidentialité minimale (RGPD).
- Dependabot, `npm audit`, CodeQL et gitleaks en CI.
- Revue manuelle de l'autorisation sur chaque route, checklist OWASP Top 10.

## Phase 3 : conteneurisation, testée en local

- Front et API sur la même adresse : Caddy envoie `/api` et `/images` vers l'API, le reste vers le front.
- CSP de la page du front, posée par Caddy.
- Volume dédié aux images de cartes.
- Dockerfile de l'API (utilisateur non root, build multi-étapes) et du front (build statique qui appelle l'API en chemin relatif).
- `docker-compose` de production : Caddy, API, front, Postgres sur réseau interne, secrets par variables d'environnement.
- Commande one-off pour les migrations et pour l'ingestion, qu'on doit pouvoir forcer en entier (images perdues).
- Trivy sur les images en CI.
- Tests de bout en bout Playwright sur les parcours critiques (inscription, connexion, construction d'un deck) contre la stack Compose complète, en CI.

Sortie : toute la stack démarre d'une commande en local, et la CI la teste de bout en bout.

## Phase 4 : VPS, domaine, premier déploiement manuel

- DNS du domaine vers le VPS.
- VPS Debian 13 (un seul, quelques euros par mois), Docker installé.
- Durcissement serveur : SSH par clé uniquement, pas de connexion root, ufw (80, 443, SSH), fail2ban, mises à jour automatiques, Postgres jamais publié.
- Inscription sur invitation : liste d'adresses en base, gérée par une commande sur le serveur.
- Publication des images sur GHCR depuis `main` ; le serveur les télécharge (ADR 0002).
- Utilisateur de déploiement limité à un script `deploy <étiquette>`.
- Premier déploiement à la main, HTTPS via Caddy, ingestion initiale des cartes, procédure écrite.

Sortie : le site répond en HTTPS sur le domaine. L'inscription reste sur invitation tant que la phase 6 n'est pas faite.

## Phase 5 : mise en production par release, sauvegardes, supervision

- Publier une release déploie par SSH l'image de son commit (ADR 0005).
- Retour arrière : redéployer la version précédente.
- Sauvegarde quotidienne chiffrée de Postgres, envoyée hors du VPS, rétention de 7 à 14 jours.
- Test de restauration réel, documenté. Livrable de la phase, pas une option.
- Supervision basique : contrôle de disponibilité externe, alerte si le site ou le disque sature, rotation des logs.

## Phase 6 : audit final et ouverture

- Scan ZAP « baseline » contre la stack de CI.
- Revue manuelle finale : autorisation, gestion des sessions et des cookies (`Secure`, `SameSite`), en-têtes, secrets, ports ouverts vus de l'extérieur.
- Vérification que la restauration des sauvegardes fonctionne toujours.
- Ouverture de l'inscription publique.

## Hors périmètre pour l'instant

- Environnement de staging (ADR 0003).
- Déploiement de `apps/ai` (ADR 0004).
- CDN pour les images de cartes.
- Mise à jour planifiée (cron) de l'ingestion des cartes.
