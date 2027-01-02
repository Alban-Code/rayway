#!/bin/bash
# Met en ligne un commit de main : deploy <étiquette>
#
# Sur le serveur, ce script est installé hors du clone, en /usr/local/sbin/deploy, et appartient à root
# (docs/deploiement.md). Modifié ici, il doit être réinstallé. L'utilisateur « deploy » ne peut lancer
# que lui, par sudo : tout ce qu'il reçoit est donc vérifié avant usage.
set -euo pipefail
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin LC_ALL=C
umask 022 # le clone reste lisible par tous

readonly DIR=/opt/rayway
readonly ENV_FILE=$DIR/.env.prod

fail() {
  echo "deploy : $*" >&2
  exit 1
}

[[ $# -eq 1 ]] || fail "usage : deploy <étiquette>"
readonly TAG=$1
[[ $TAG =~ ^[0-9a-f]{40}$ ]] || fail "étiquette mal formée : le hachage complet (40 caractères) d'un commit de main est attendu"
[[ $EUID -eq 0 ]] || fail "à lancer avec sudo"
[[ -f $ENV_FILE ]] || fail "$ENV_FILE introuvable"

# Un seul déploiement à la fois.
exec 9>/run/rayway-deploy.lock
flock -n 9 || fail "un autre déploiement est en cours"

clone() { git -C "$DIR" "$@"; }

clone fetch --quiet origin main || fail "impossible de récupérer main depuis GitHub"
clone merge-base --is-ancestor "$TAG" origin/main 2>/dev/null || fail "ce commit n'est pas dans main"

before=$(clone rev-parse HEAD)
readonly before
clone checkout --quiet --detach "$TAG"

# Tant que la stack n'a pas été touchée, un échec remet le clone sur la version qui tourne.
abort() {
  clone checkout --quiet --detach "$before"
  fail "$@"
}

# L'empreinte du Caddyfile : quand elle change, Compose recrée Caddy, qui ne relit pas son fichier sinon.
caddyfile_hash=$(sha256sum "$DIR/deploy/Caddyfile" | cut -d' ' -f1) || abort "ce commit n'a pas de deploy/Caddyfile"
readonly caddyfile_hash

compose() {
  IMAGE_TAG=$TAG CADDYFILE_HASH=$caddyfile_hash \
    docker compose --env-file "$ENV_FILE" -f "$DIR/docker-compose.prod.yml" "$@" </dev/null
}

compose pull --quiet || abort "téléchargement des images impossible. La CI de ce commit a-t-elle publié les siennes ? Rien n'a changé."
compose run --rm -T api npm run migrate:prod || abort "les migrations ont échoué. La version précédente tourne toujours."

# Les commandes lancées ensuite à la main (rayway, ingestion) prennent la même image.
if grep -q '^IMAGE_TAG=' "$ENV_FILE"; then
  sed -i "s/^IMAGE_TAG=.*/IMAGE_TAG=$TAG/" "$ENV_FILE"
else
  printf '\nIMAGE_TAG=%s\n' "$TAG" >>"$ENV_FILE"
fi

compose up -d --wait --remove-orphans || fail "la stack ne démarre pas. Voir les journaux (docs/deploiement.md)."

origin=$(sed -n 's/^APP_ORIGIN=//p' "$ENV_FILE" | tail -n 1 | tr -d "\"'\r")
# La page vient du front, /api/types de l'API et de la base.
for url in "$origin/" "$origin/api/types"; do
  curl --fail --silent --show-error --output /dev/null --max-time 10 \
    --retry 20 --retry-delay 3 --retry-all-errors "$url" ||
    fail "$url ne répond pas. La version $TAG est lancée : voir les journaux (docs/deploiement.md)."
done

logger -t rayway-deploy "en ligne : $TAG (clone précédemment sur $before)" || true
echo "En ligne : $TAG"
[[ $before == "$TAG" ]] || echo "Avant : $before"
