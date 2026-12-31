# Images construites en CI, tirées par le VPS

GitHub Actions lance les contrôles, construit les images Docker de l'API et du front, les pousse sur GHCR, puis le VPS les tire et redémarre via SSH avec un utilisateur de déploiement limité. Un merge sur `main` dont la CI est verte déploie automatiquement ; un bouton manuel permet de revenir à l'image précédente. Les PR lancent la CI sans déployer.

Construire sur le VPS a été écarté : plus lent, et le serveur de production n'a pas à porter les outils de build.

## Consequences

- Front et API partagent la même adresse : le front appelle l'API en chemin relatif, son image ne dépend pas du domaine.
- La clé SSH de déploiement et les secrets de production vivent dans les secrets GitHub, jamais dans le dépôt.
