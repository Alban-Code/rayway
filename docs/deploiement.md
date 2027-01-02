# Déploiement sur le serveur

De quoi mettre Rayway en ligne, puis le remettre en ligne, sur un VPS Debian 13 (ADR [0001](adr/0001-un-seul-vps-docker-compose-caddy.md) et [0002](adr/0002-images-construites-en-ci-poussees-sur-ghcr.md)). Tout se fait à la main ; le déploiement à la publication d'une release viendra avec #46.

Les commandes se lancent sur le serveur, sauf mention contraire. `<IP>` est l'adresse IPv4 du serveur, `<adresse>` une adresse e-mail.

| Sur le serveur | Rôle |
| --- | --- |
| `/opt/rayway` | Clone du dépôt, à root |
| `/opt/rayway/.env.prod` | Secrets et réglages, lisibles par root seul |
| `/usr/local/sbin/deploy` | Met en ligne un commit de `main` |
| `/usr/local/sbin/rayway` | Gère les invitations |
| Utilisateur `deploy` | Ne peut lancer en root que `deploy` |

Il n'y a **aucune sauvegarde** avant #46 : les comptes et les decks peuvent être perdus.

## Avant de commencer

- Un compte d'administration avec `sudo`, joignable en SSH par clé.
- Docker et son module Compose installés (`docker compose version`), d'après la [documentation de Docker](https://docs.docker.com/engine/install/debian/).
- Le domaine, et son envoi d'e-mails déjà validé chez Resend (SPF et DKIM, voir le README).
- Sur GitHub, le dernier commit de `main` a ses images : le job `publier` de la CI est vert, et les paquets `rayway-api` et `rayway-web` sont publics.

## 1. Vérifier le durcissement

Ne rien mettre en ligne tant qu'un de ces points manque.

```bash
sudo ufw status verbose
```

Attendu : `Status: active`, entrées refusées par défaut, et seuls SSH, 80 et 443 autorisés. Ajouter ce qui manque avec `sudo ufw allow 80,443/tcp`.

```bash
sudo sshd -T | grep -E '^(permitrootlogin|passwordauthentication|kbdinteractiveauthentication|pubkeyauthentication) '
```

Attendu : `permitrootlogin no`, `passwordauthentication no`, `kbdinteractiveauthentication no`, `pubkeyauthentication yes`.

```bash
sudo fail2ban-client status sshd
systemctl is-enabled unattended-upgrades
apt-config dump APT::Periodic
```

Attendu : la prison `sshd` répond, `enabled`, puis `Update-Package-Lists "1"` et `Unattended-Upgrade "1"`.

### Couper les services d'écoute inutiles

```bash
sudo ss -tulpn
```

Seuls doivent rester `sshd` sur le port 22, le client DHCP (UDP 68) et ce qui n'écoute que sur `127.0.0.1` ou `[::1]`. Pour chaque autre ligne, identifier le programme (dernière colonne) puis l'arrêter pour de bon, par exemple :

```bash
sudo systemctl disable --now <service>
```

Le port 5355 est la résolution LLMNR de `systemd-resolved` : écrire `LLMNR=no` dans `/etc/systemd/resolved.conf`, puis `sudo systemctl restart systemd-resolved`.

> Docker écrit ses propres règles de pare-feu : un port publié par un conteneur est joignable **même si `ufw` ne l'autorise pas**. Seul Caddy publie des ports (80 et 443) dans `docker-compose.prod.yml` ; ne pas en ajouter, et vérifier depuis l'extérieur (étape 8).

## 2. DNS

Chez le registraire, dans la zone du domaine :

| Type | Nom | Valeur |
| --- | --- | --- |
| `A` | `@` | `<IP>` |
| `A` | `www` | `<IP>` |

- Supprimer les autres `A`, `AAAA`, `CNAME` ou `ALIAS` sur `@` et `www` (page d'attente du registraire comprise). Pas d'`AAAA` : la stack n'est pas réglée pour IPv6.
- Ne pas toucher aux enregistrements posés pour Resend.
- S'il existe des enregistrements `CAA`, l'un d'eux doit autoriser `letsencrypt.org`.

Attendre que les deux noms répondent avant de continuer, sans quoi Caddy n'obtient pas de certificat. Sur le PC :

```powershell
Resolve-DnsName rayway.fr -Type A
```

```powershell
Resolve-DnsName www.rayway.fr -Type A
```

## 3. Installer le clone, les commandes et l'utilisateur `deploy`

```bash
sudo apt-get update && sudo apt-get install -y git curl
sudo -i
```

La suite des étapes 3 à 5 se tape dans ce shell root.

```bash
git clone https://github.com/Alban-Code/rayway.git /opt/rayway
install -m 600 /opt/rayway/.env.prod.example /opt/rayway/.env.prod
install -m 755 /opt/rayway/deploy/deploy.sh /usr/local/sbin/deploy
install -m 755 /opt/rayway/deploy/rayway.sh /usr/local/sbin/rayway
useradd --create-home --shell /bin/bash deploy
install -m 440 /opt/rayway/deploy/sudoers /etc/sudoers.d/rayway
visudo -c
```

Vérifier : `sudo -l -U deploy` ne liste que `/usr/local/sbin/deploy`, et `id deploy` ne montre ni `sudo` ni `docker`. Le compte n'a pas de mot de passe ; sa clé SSH viendra avec #46.

## 4. Secrets et réglages

Chez Resend, créer une clé d'API `rayway-prod`, avec le droit d'envoi seul (« Sending access »). Elle ne s'affiche qu'une fois.

Générer les deux secrets directement dans le fichier, puis compléter le reste :

```bash
cd /opt/rayway
sed -i "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$(openssl rand -hex 32)/" .env.prod
sed -i "s/^BETTER_AUTH_SECRET=.*/BETTER_AUTH_SECRET=$(openssl rand -hex 32)/" .env.prod
nano .env.prod
```

| Variable | Valeur |
| --- | --- |
| `APP_ORIGIN` | `https://rayway.fr` |
| `WWW_ORIGIN` | `https://www.rayway.fr` |
| `IMAGE_TAG` | Laisser vide : `deploy` l'écrit |
| `SMTP_URL` | `smtps://resend:<clé>@smtp.resend.com:465` |
| `MAIL_FROM` | `"Rayway <ne-pas-repondre@rayway.fr>"` |
| `SIGNUP_MODE` | Laisser en commentaire : l'inscription est sur invitation |

`ls -l .env.prod` doit montrer `-rw------- root root`.

Ne pas changer `POSTGRES_PASSWORD` après le premier déploiement : la base garde le mot de passe de sa création.

## 5. Premier déploiement

```bash
deploy "$(git -C /opt/rayway rev-parse origin/main)"
```

`deploy` place le clone sur le commit, télécharge les images, applique les migrations, démarre la stack et interroge le site. La première fois, Caddy demande aussi les certificats. La fin attendue est `En ligne : <commit>`. Quitter ensuite le shell root avec `exit`.

## 6. Ingestion des cartes

Longue : les images pèsent environ 2 Go. Elle tourne en arrière-plan, pour survivre à une coupure de la connexion SSH.

```bash
sudo -i
cd /opt/rayway
docker compose --env-file .env.prod -f docker-compose.prod.yml run -d --name rayway-ingestion api npm run ingest:punk:prod
docker logs -f rayway-ingestion
```

`Ctrl+C` quitte le suivi sans arrêter l'ingestion. Une fois terminée :

```bash
docker inspect --format '{{.State.ExitCode}}' rayway-ingestion
docker logs rayway-ingestion 2>&1 | grep -c image_download_failed
docker rm rayway-ingestion
```

Attendu : `0`, puis `0`. S'il manque des images, relancer en ajoutant `-- --force` à la fin de la commande `run` (voir le README).

## 7. Invitations

```bash
sudo rayway invite add <adresse>
sudo rayway invite list
sudo rayway invite remove <adresse>
```

La liste vit en base : un changement prend effet aussitôt. Retirer une adresse ne ferme pas un compte déjà créé.

## 8. Vérifications

- `https://rayway.fr` s'ouvre avec un certificat valide, et `https://www.rayway.fr` y renvoie.
- `https://rayway.fr/api/docs` répond 404.
- Le catalogue affiche les cartes et leurs images.
- Une adresse invitée s'inscrit, reçoit l'e-mail de vérification, se connecte et construit un deck.
- Une adresse non invitée est refusée.
- Depuis l'extérieur, seuls SSH, 80 et 443 répondent. Sur le PC, avec [nmap](https://nmap.org/) : `nmap -Pn -p- <IP>`.
- Après `sudo reboot`, le site revient tout seul.

## Mettre à jour

Choisir un commit de `main` dont le job `publier` est vert, prendre son hachage complet, puis :

```bash
sudo deploy <commit>
```

Relancer la même commande est sans risque. Le compte `deploy` lance la même, avec le même `sudo`.

`deploy`, `rayway` et la règle `sudo` sont des copies : si leurs sources (`deploy/`) ont changé, les réinstaller après le déploiement, avec les commandes `install` de l'étape 3.

## Revenir à la version précédente

`deploy` affiche la version d'avant, et le journal garde les précédentes :

```bash
sudo journalctl -t rayway-deploy
sudo deploy <commit précédent>
```

**Les migrations ne sont pas défaites** : l'ancien code tourne sur le schéma récent. Si une migration a supprimé ou renommé ce qu'il lit, revenir en arrière ne suffit pas, et il faut corriger en avant.

## En cas de problème

Ces commandes se lancent dans un shell root, depuis `/opt/rayway`.

```bash
docker compose --env-file .env.prod -f docker-compose.prod.yml ps
docker compose --env-file .env.prod -f docker-compose.prod.yml logs --tail 100 api
docker compose --env-file .env.prod -f docker-compose.prod.yml logs --tail 100 caddy
```

| Message de `deploy` | Que faire |
| --- | --- |
| Commit absent de `main` | Vérifier le hachage ; il faut les 40 caractères |
| Images introuvables | Le job `publier` de ce commit n'a pas réussi, ou le commit n'était pas la tête de `main` |
| Migrations en échec | L'ancienne version tourne toujours ; lire la sortie |
| Le site ne répond pas | Lire les journaux de `caddy` (certificat, DNS) et de `api` |

Arrêter la stack : `down` à la place de `ps`. **Jamais `down -v`**, qui efface la base.

Disque plein : `docker image prune --all` supprime les images des anciennes versions ; un retour en arrière les retéléchargera.
