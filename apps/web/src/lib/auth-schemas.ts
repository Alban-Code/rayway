import type { ParseKeys } from "i18next";
import { z } from "zod";

// Les messages sont des clés de traduction, traduites à l'affichage.
const key = (k: ParseKeys) => k

export const signInSchema = z.object({
    email: z.email(key("validation.email")),
    password: z.string().min(1, key("validation.passwordRequired"))
})

export const signUpSchema = z.object({
    email: z.email(key("validation.email")),
    password: z.string().min(8, key("validation.passwordTooShort")),
    name: z.string().min(2, key("validation.nameTooShort"))
})

export type SignInInput = z.infer<typeof signInSchema>
export type SignUpInput = z.infer<typeof signUpSchema>