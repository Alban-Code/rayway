import { describe, expect, it } from "vitest"
import { ApiError } from "@/api/client"
import { loadErrorKey, shouldRetry } from "./apiErrors"

const tooMany = new ApiError(429, "ThrottlerException: Too Many Requests")

describe("loadErrorKey", () => {
    it("annonce un trop grand nombre de requêtes à la place du message de l'écran", () => {
        expect(loadErrorKey(tooMany, "decks.loadError")).toBe("errors.tooManyRequests")
    })

    it("garde le message de l'écran pour les autres échecs", () => {
        expect(loadErrorKey(new ApiError(500, "Internal server error"), "decks.loadError")).toBe("decks.loadError")
        expect(loadErrorKey(new TypeError("Failed to fetch"), "cards.loadError")).toBe("cards.loadError")
    })
})

describe("shouldRetry", () => {
    // Relancer une requête refusée pour débit ne ferait que prolonger le refus.
    it("ne relance pas après un 429", () => {
        expect(shouldRetry(0, tooMany)).toBe(false)
    })

    it("relance trois fois les autres échecs", () => {
        const error = new ApiError(500, "Internal server error")

        expect(shouldRetry(2, error)).toBe(true)
        expect(shouldRetry(3, error)).toBe(false)
    })
})
