import { defineConfig } from "vitest/config";
import swc from "unplugin-swc";

// La base vient de TEST_DATABASE_URL, jamais du DATABASE_URL de .env (qui est la base de dev).
const databaseUrl = process.env.TEST_DATABASE_URL
    ?? "postgresql://rayway:rayway@localhost:5432/rayway_test?schema=public";

export default defineConfig({
    test: {
        globals: true,
        root: "./",
        include: ["test/integration/**/*.test.ts"],
        environment: "node",
        // Tous les fichiers partagent une seule base : ils doivent tourner l'un après l'autre.
        fileParallelism: false,
        globalSetup: ["test/integration/global-setup.ts"],
        setupFiles: ["test/integration/setup.ts"],
        env: {
            DATABASE_URL: databaseUrl,
            BETTER_AUTH_SECRET: "secret-de-test-sans-aucune-valeur-reelle",
            BETTER_AUTH_URL: "http://localhost:3000",
            // Volontairement différente du front de dev : une origine codée en dur ferait échouer les tests.
            WEB_ORIGIN: "http://front.test",
            IMAGE_STORAGE_PATH: "test/integration/fixtures",
            IMAGE_BASE_URL: "http://localhost:3000/images",
            // Un hôte qui n'existe pas : nodemailer est remplacé dans setup.ts.
            SMTP_URL: "smtp://mail.test:25",
            MAIL_FROM: "Rayway <ne-pas-repondre@rayway.test>",
        },
    },
    plugins: [swc.vite()]
})
