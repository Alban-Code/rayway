import { en } from "@/i18n/locales/en"
import type { ParseKeys } from "i18next"

// Better Auth désigne chaque refus par un code stable.
export function authErrorKey(error: { code?: string, status?: number }, fallback: ParseKeys): ParseKeys {
    // La limitation de débit répond sans code.
    if (error.status === 429) return "errors.tooManyRequests"
    return error.code && error.code in en.errors.auth ? `errors.auth.${error.code as keyof typeof en.errors.auth}` : fallback
}
