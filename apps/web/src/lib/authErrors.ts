import { en } from "@/i18n/locales/en"
import type { ParseKeys } from "i18next"

// Better Auth désigne chaque refus par un code stable.
export function authErrorKey(error: { code?: string }, fallback: ParseKeys): ParseKeys {
    return error.code && error.code in en.errors.auth ? `errors.auth.${error.code as keyof typeof en.errors.auth}` : fallback
}
