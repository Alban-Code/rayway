import { afterEach, describe, expect, it, vi } from "vitest"
import { createDeck, deleteDeck, updateDeck, type CreateDeckDto } from "./decks"

function stubResponse(response: Response) {
    const fetchStub = vi.fn().mockResolvedValue(response)
    vi.stubGlobal("fetch", fetchStub)
    return fetchStub
}

afterEach(() => vi.unstubAllGlobals())

describe("deleteDeck", () => {
    it("accepte la réponse vide (204) de la suppression", async () => {
        const fetchStub = stubResponse(new Response(null, { status: 204 }))

        await expect(deleteDeck("abc")).resolves.toBeUndefined()

        expect(fetchStub).toHaveBeenCalledWith(
            expect.stringMatching(/\/api\/decks\/abc$/),
            expect.objectContaining({ method: "DELETE", credentials: "include" }),
        )
    })

    it("remonte l'erreur de l'API avec son statut", async () => {
        stubResponse(new Response(JSON.stringify({ message: "deck abc not found" }), { status: 404 }))

        await expect(deleteDeck("abc")).rejects.toMatchObject({ status: 404, message: "deck abc not found" })
    })
})


const deck: CreateDeckDto = { name: "Deck Zoro", languageCode: "en", leader: { variantCode: "OP01-001", languageCode: "en" }, cards: [] }

describe("enregistrement d'un deck", () => {
    it("envoie le deck entier à la création", async () => {
        const fetchStub = stubResponse(new Response(JSON.stringify({ id: "abc" }), { status: 201 }))

        await expect(createDeck(deck)).resolves.toEqual({ id: "abc" })

        expect(fetchStub).toHaveBeenCalledWith(
            expect.stringMatching(/\/api\/decks$/),
            expect.objectContaining({ method: "POST", body: JSON.stringify(deck), credentials: "include" }),
        )
    })

    it("remplace un deck existant à la mise à jour", async () => {
        const fetchStub = stubResponse(new Response(JSON.stringify({ id: "abc" }), { status: 200 }))

        await updateDeck("abc", deck)

        expect(fetchStub).toHaveBeenCalledWith(
            expect.stringMatching(/\/api\/decks\/abc$/),
            expect.objectContaining({ method: "PUT", body: JSON.stringify(deck), credentials: "include" }),
        )
    })
})
