# Un seul VPS, Docker Compose et Caddy

Rayway est hébergé sur un unique VPS Linux (Ubuntu LTS, quelques euros par mois). Postgres, l'API, le front et Caddy tournent comme services d'un même `docker-compose`, Caddy gérant HTTPS automatiquement. Le but est de comprendre chaque brique : une seule machine, peu de pièces mobiles, et la même description (Compose) qu'en local.

## Considered Options

- **Node et Postgres installés sur la machine, gérés par systemd et nginx.** Rejeté : mises à jour et retour arrière plus manuels, et l'environnement n'est pas reproductible hors du serveur.
- **PaaS ou Kubernetes.** Rejeté : cache justement ce qu'on veut apprendre, et coûte plus cher pour un usage de cette taille.

## Consequences

- Un seul point de défaillance : si le VPS tombe, le site tombe. Les sauvegardes hors serveur sont donc obligatoires, pas optionnelles.
- Postgres n'est jamais exposé à l'extérieur du réseau Compose.
