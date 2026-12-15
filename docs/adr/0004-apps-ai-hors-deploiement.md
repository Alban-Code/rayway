# apps/ai reste hors du déploiement

Seuls `apps/api`, `apps/web` et Postgres sont mis en ligne. `apps/ai` dépend d'un Ollama local et lit directement la base de l'API ; l'exposer sur internet ou le faire tourner sur un petit VPS n'a pas de sens pour l'instant.

## Consequences

- Le schéma de la base reste partagé : `apps/ai` doit rester compatible avec `schema.prisma`, mais n'est pas testé par la CI de déploiement.
- Si `apps/ai` est un jour déployé, il aura son propre ADR, y compris pour l'accès à la base.
