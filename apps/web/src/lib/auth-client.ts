import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
    // Absente en production : Better Auth prend alors l'adresse de la page.
    baseURL: import.meta.env.VITE_API_URL,
});

export const { signIn, signUp, signOut, useSession } = authClient;