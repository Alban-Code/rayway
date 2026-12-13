import { afterEach, describe, expect, it, vi } from "vitest"
import { deleteDeck } from "./decks"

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
