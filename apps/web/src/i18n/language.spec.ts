import { describe, expect, it } from "vitest"
import { catalogLanguage, initialLanguage, withRequestedLanguage } from "./language"

describe("initialLanguage", () => {
    it("à la première visite, suit un navigateur en français", () => {
        expect(initialLanguage(null, "fr")).toBe("fr")
        expect(initialLanguage(null, "fr-CA")).toBe("fr")
    })

    it("à la première visite, prend l'anglais pour un navigateur d'une autre langue", () => {
        expect(initialLanguage(null, "de-DE")).toBe("en")
        expect(initialLanguage(null, "")).toBe("en")
    })

    it("garde le choix mémorisé, quelle que soit la langue du navigateur", () => {
        expect(initialLanguage("en", "fr-FR")).toBe("en")
        expect(initialLanguage("fr", "en-US")).toBe("fr")
    })

    it("ignore une valeur mémorisée qui n'est plus une langue de l'interface", () => {
        expect(initialLanguage("xx", "fr-FR")).toBe("fr")
    })
})

describe("catalogLanguage", () => {
    it("suit la langue de l'interface quand l'adresse n'en demande pas", () => {
        expect(catalogLanguage(null, "fr")).toBe("fr")
        expect(catalogLanguage(null, "en")).toBe("en")
    })

    it("respecte le choix de l'adresse, y compris l'anglais dans une interface en français", () => {
        expect(catalogLanguage("en", "fr")).toBe("en")
        expect(catalogLanguage("fr", "en")).toBe("fr")
    })

    it("ignore une langue de cartes inconnue", () => {
        expect(catalogLanguage("xx", "fr")).toBe("fr")
    })

    it("montre les cartes en anglais pour une interface dans une langue sans cartes", () => {
        expect(catalogLanguage(null, "es")).toBe("en")
    })
})

describe("withRequestedLanguage", () => {
    it("n'écrit rien quand l'adresse montre déjà les cartes dans la langue voulue", () => {
        expect(withRequestedLanguage("?q=zoro", "fr", "fr")).toBe("q=zoro")
        expect(withRequestedLanguage("?lang=en", "en", "fr")).toBe("lang=en")
    })

    it("écrit la langue voulue quand l'adresse en montrerait une autre", () => {
        expect(withRequestedLanguage("", "en", "fr")).toBe("lang=en")
        expect(withRequestedLanguage("?lang=en", "fr", "fr")).toBe("lang=fr")
    })
})
