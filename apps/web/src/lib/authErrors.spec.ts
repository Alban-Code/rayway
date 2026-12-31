import { describe, expect, it } from "vitest"
import { authErrorKey } from "./authErrors"

describe("authErrorKey", () => {
    it("traduit les refus connus de l'authentification", () => {
        expect(authErrorKey({ code: "INVALID_EMAIL_OR_PASSWORD" }, "errors.signIn")).toBe("errors.auth.INVALID_EMAIL_OR_PASSWORD")
        expect(authErrorKey({ code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" }, "errors.signUp")).toBe("errors.auth.USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL")
    })

    it("retombe sur le message général de l'écran pour un refus inconnu ou sans code", () => {
        expect(authErrorKey({ code: "SOMETHING_NEW" }, "errors.signUp")).toBe("errors.signUp")
        expect(authErrorKey({}, "errors.signIn")).toBe("errors.signIn")
    })

    // La réponse 429 de Better Auth n'a pas de code, seulement un statut.
    it("annonce un trop grand nombre d'essais", () => {
        expect(authErrorKey({ status: 429 }, "errors.signIn")).toBe("errors.tooManyRequests")
    })
})
