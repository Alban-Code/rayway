import { ApiError } from "@/api/client"
import type { ParseKeys } from "i18next"

export function isRateLimited(error: unknown) {
    return error instanceof ApiError && error.status === 429
}

export function loadErrorKey(error: unknown, fallback: ParseKeys): ParseKeys {
    return isRateLimited(error) ? "errors.tooManyRequests" : fallback
}

// Le réglage par défaut de TanStack Query (trois relances), sauf sur un refus pour débit.
export function shouldRetry(failureCount: number, error: unknown) {
    return !isRateLimited(error) && failureCount < 3
}
