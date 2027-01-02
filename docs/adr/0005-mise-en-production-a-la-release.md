# La production est mise à jour à la publication d'une release

Un merge sur `main` dont la CI est verte publie les images sur GHCR, mais ne déploie pas. La production change quand une release GitHub est publiée : l'image déjà construite pour son commit est déployée par SSH, sans reconstruction. Revenir en arrière, c'est redéployer la version précédente.

Cela remplace le déclenchement prévu par l'[ADR 0002](0002-images-construites-en-ci-poussees-sur-ghcr.md) ; le reste de cet ADR tient.

## Considered Options

- **Déployer à chaque merge.** Rejeté : chaque merge partirait en production, mises à jour de dépendances comprises, sans choisir le moment.
- **Un bouton manuel, sans release.** Rejeté : ni numéro de version ni notes pour savoir ce qui tourne.

## Consequences

- `main` peut prendre de l'avance sur la production.
- Les migrations ne sont pas défaites par un retour à la version précédente.
- Les secrets de l'application vivent dans `.env.prod` sur le serveur, lisible par root seul. GitHub ne garde que la clé SSH de déploiement.
