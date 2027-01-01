import { z } from "zod";

// La CSP interdit eval. Sans ce réglage, zod le tente pour aller plus vite et le navigateur signale une violation.
// À importer avant tout schéma.
z.config({ jitless: true });
