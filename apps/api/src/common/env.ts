import { loadEnv } from './load-env.js';

// Évalué à l'import, avant que Better Auth et CORS ne lisent leur configuration.
export const env = loadEnv(process.env);
