import { afterEach, describe, expect, it, vi } from "vitest"

afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
})

describe("sans VITE_API_URL (l'image de production)", () => {
    it("appelle l'API à la même adresse que la page", async () => {
        vi.stubEnv("VITE_API_URL", undefined)
        vi.resetModules()
        const fetchStub = vi.fn().mockResolvedValue(new Response("[]"))
        vi.stubGlobal("fetch", fetchStub)
        const { api } = await import("./client")

        await api("/types")

        expect(fetchStub).toHaveBeenCalledWith("/api/types", expect.objectContaining({ credentials: "include" }))
    })
})
