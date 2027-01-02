#!/bin/bash
# Essaie deploy.sh, rayway.sh et sudoers dans un Debian 13 jetable : npm run test:deploy.
# Docker et curl sont remplacés par des leurres qui notent leurs appels ; git, sudo et les droits sont réels.
# Ne jamais lancer sur une vraie machine : il écrit dans /opt, /usr/local et /etc/sudoers.d.
set -euo pipefail
[[ -f /.dockerenv ]] || { echo "test.sh : réservé au conteneur jetable" >&2; exit 1; }

SRC=$(dirname "$(readlink -f "$0")")
apt-get update -qq >/dev/null
apt-get install -y -qq --no-install-recommends git sudo bsdutils >/dev/null

export GIT_AUTHOR_NAME=test GIT_AUTHOR_EMAIL=test@example.invalid
export GIT_COMMITTER_NAME=test GIT_COMMITTER_EMAIL=test@example.invalid
CALLS=/tmp/appels

# ── Leurres ──────────────────────────────────────────────────────────────────
# Un fichier /tmp/echec-<nom> fait échouer la commande correspondante.
cat >/usr/local/bin/docker <<'EOF'
#!/bin/bash
echo "docker IMAGE_TAG=${IMAGE_TAG:-} CADDYFILE_HASH=${CADDYFILE_HASH:-} $*" >>/tmp/appels
for step in pull migrate up; do
  [[ -e /tmp/echec-$step && " $* " == *" $step"* ]] && exit 1
done
exit 0
EOF
cat >/usr/local/bin/curl <<'EOF'
#!/bin/bash
echo "curl ${*: -1}" >>/tmp/appels
[[ ! -e /tmp/echec-curl ]]
EOF
chmod 755 /usr/local/bin/docker /usr/local/bin/curl

# ── Un dépôt avec deux commits sur main et un hors de main ───────────────────
git init -q --bare -b main /srv/origine.git
git clone -q /srv/origine.git /tmp/travail 2>/dev/null
cd /tmp/travail
mkdir deploy
echo "v1" >deploy/Caddyfile
echo ".env.prod" >.gitignore
git add . && git commit -qm v1
V1=$(git rev-parse HEAD)
echo "v2" >deploy/Caddyfile
git commit -qam v2
V2=$(git rev-parse HEAD)
git push -q origin HEAD:main
git switch -qc ailleurs
git commit -qm hors --allow-empty
SIDE=$(git rev-parse HEAD)
git push -q origin ailleurs
cd /

# ── L'installation, comme dans docs/deploiement.md ───────────────────────────
git clone -q /srv/origine.git /opt/rayway
install -m 600 /dev/null /opt/rayway/.env.prod
printf 'APP_ORIGIN=https://exemple.test\nIMAGE_TAG=\n' >/opt/rayway/.env.prod
install -o root -g root -m 755 "$SRC/deploy.sh" /usr/local/sbin/deploy
install -o root -g root -m 755 "$SRC/rayway.sh" /usr/local/sbin/rayway
install -o root -g root -m 440 "$SRC/sudoers" /etc/sudoers.d/rayway
visudo -cq
useradd --create-home --shell /bin/bash deploy

# ── Outils de vérification ───────────────────────────────────────────────────
FAILED=0
ok() { echo "  ok    $1"; }
ko() { echo "  ÉCHEC $1"; FAILED=1; }
check() { # <description> <commande…> : doit réussir
  local label=$1
  shift
  if "$@" >/tmp/sortie 2>&1; then ok "$label"; else ko "$label"; sed 's/^/        /' /tmp/sortie; fi
}
refuse() { # <description> <commande…> : doit échouer
  local label=$1
  shift
  if "$@" >/tmp/sortie 2>&1; then ko "$label"; sed 's/^/        /' /tmp/sortie; else ok "$label"; fi
}
as_deploy() { su deploy -c "cd ~ && $(printf '%q ' "$@")"; }
head_is() { [[ $(git -C /opt/rayway rev-parse HEAD) == "$1" ]]; }
tag_is() { [[ $(grep '^IMAGE_TAG=' /opt/rayway/.env.prod) == "IMAGE_TAG=$1" ]]; }
no_call() { [[ ! -s $CALLS ]]; }
reset() { rm -f /tmp/echec-*; : >$CALLS; }

echo "Étiquettes refusées"
for tag in "" main HEAD "${V1:0:7}" "${V1^^}" "$V1;id" "$V1"$'\n'id --help '$(id)'; do
  reset
  refuse "mal formée : $(printf '%q' "$tag")" as_deploy sudo /usr/local/sbin/deploy "$tag"
done
reset
refuse "aucune étiquette" as_deploy sudo /usr/local/sbin/deploy
refuse "deux étiquettes" as_deploy sudo /usr/local/sbin/deploy "$V1" "$V2"
refuse "commit hors de main" as_deploy sudo /usr/local/sbin/deploy "$SIDE"
refuse "commit inconnu" as_deploy sudo /usr/local/sbin/deploy 0000000000000000000000000000000000000000
check "rien n'a été lancé" no_call
check "le clone n'a pas bougé" head_is "$V2"

echo "Déploiement"
reset
check "deploy accepte un commit de main" as_deploy sudo /usr/local/sbin/deploy "$V1"
check "le clone est sur ce commit" head_is "$V1"
check "IMAGE_TAG le nomme" tag_is "$V1"
check ".env.prod reste à root seul" test "$(stat -c '%U:%G %a' /opt/rayway/.env.prod)" = "root:root 600"
check "images, migrations, démarrage puis vérification, dans cet ordre" \
  test "$(grep -oE ' pull | migrate:prod| up |^curl' $CALLS | tr -d ' ' | uniq | tr '\n' ' ')" = "pull migrate:prod up curl "
check "les images sont celles du commit" grep -q "IMAGE_TAG=$V1 .* pull" $CALLS
check "l'empreinte du Caddyfile est transmise" grep -q "CADDYFILE_HASH=$(echo v1 | sha256sum | cut -d' ' -f1)" $CALLS
check "la page et l'API sont interrogées" grep -qx "curl https://exemple.test/api/types" $CALLS
check "relance avec la même étiquette" as_deploy sudo /usr/local/sbin/deploy "$V1"
check "une seule ligne IMAGE_TAG" test "$(grep -c '^IMAGE_TAG=' /opt/rayway/.env.prod)" = 1
check "version suivante" as_deploy sudo /usr/local/sbin/deploy "$V2"
check "retour à la précédente" as_deploy sudo /usr/local/sbin/deploy "$V1"
check "le clone est revenu" head_is "$V1"

echo "Échecs"
for step in pull migrate; do
  reset
  touch /tmp/echec-$step
  refuse "échec à l'étape $step" as_deploy sudo /usr/local/sbin/deploy "$V2"
  check "  le clone reste sur la version qui tourne" head_is "$V1"
  check "  IMAGE_TAG aussi" tag_is "$V1"
done
for step in up curl; do
  reset
  touch /tmp/echec-$step
  refuse "échec à l'étape $step" as_deploy sudo /usr/local/sbin/deploy "$V2"
done
reset

echo "Droits de l'utilisateur deploy"
refuse "aucune autre commande en root" as_deploy sudo -n /usr/bin/id
refuse "pas de shell root" as_deploy sudo -n -s
refuse "pas la commande rayway" as_deploy sudo -n /usr/local/sbin/rayway invite list
refuse "pas de variable imposée au script" as_deploy sudo -n PATH=/tmp /usr/local/sbin/deploy "$V1"
echo 'touch /tmp/injecte' >/tmp/injection
as_deploy env BASH_ENV=/tmp/injection sudo -n /usr/local/sbin/deploy "$V1" >/dev/null 2>&1 || true
check "BASH_ENV n'atteint pas le script" test "$(stat -c %U /tmp/injecte 2>/dev/null || echo absent)" != root
refuse "ne lit pas .env.prod" as_deploy cat /opt/rayway/.env.prod
for path in /usr/local/sbin/deploy /usr/local/sbin /opt/rayway /opt/rayway/.env.prod \
  /opt/rayway/deploy/Caddyfile /opt/rayway/.git /etc/sudoers.d/rayway; do
  refuse "ne peut pas modifier $path" as_deploy test -w "$path"
done
check "hors des groupes sudo et docker" test -z "$(id -nG deploy | tr ' ' '\n' | grep -xE 'sudo|docker' || true)"

echo "Commande rayway"
reset
check "rayway invite add" /usr/local/sbin/rayway invite add personne@example.test
check "  lance la commande de l'image" grep -q "run --rm -T api npm run --silent invite:prod -- add personne@example.test$" $CALLS
refuse "une autre commande" /usr/local/sbin/rayway shell

[[ $FAILED -eq 0 ]] && echo "Tout est bon." || { echo "Des vérifications échouent." >&2; exit 1; }
