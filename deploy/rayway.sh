#!/bin/bash
# Commandes d'administration, réservées à qui a sudo : sudo rayway invite add|remove <adresse> | list
#
# Installé en /usr/local/sbin/rayway (docs/deploiement.md). L'image est celle du dernier « deploy ».
set -euo pipefail
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin

readonly DIR=/opt/rayway

if [[ ${1:-} != invite ]]; then
  echo "usage : rayway invite add|remove <adresse> | rayway invite list" >&2
  exit 1
fi
shift
if [[ $EUID -ne 0 ]]; then
  echo "rayway : à lancer avec sudo" >&2
  exit 1
fi

# La commande de l'image vérifie l'action et l'adresse.
exec docker compose --env-file "$DIR/.env.prod" -f "$DIR/docker-compose.prod.yml" \
  run --rm -T api npm run --silent invite:prod -- "$@" </dev/null
