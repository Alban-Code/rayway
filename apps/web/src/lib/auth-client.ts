import { createAuthClient } from "better-auth/react";
import i18n from "@/i18n";

export const authClient = createAuthClient({
    // Absente en production : Better Auth prend alors l'adresse de la page.
    baseURL: import.meta.env.VITE_API_URL,
    fetchOptions: {
        // L'API écrit ses e-mails dans la langue de l'interface.
        onRequest: (context) => { context.headers.set("Accept-Language", i18n.language) },
    },
});

export const { signIn, signUp, signOut, useSession, requestPasswordReset, resetPassword, sendVerificationEmail, deleteUser } = authClient;
