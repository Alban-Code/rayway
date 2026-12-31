// Une autre adresse que celle de jsdom par défaut, localhost:3000, qui est aussi celle de l'API en dev.
// @vitest-environment-options { "url": "http://rayway.test/" }
import { http, HttpResponse } from "msw"
import { server } from "@/test/server"

afterEach(() => vi.unstubAllEnvs())

describe("sans VITE_API_URL (l'image de production)", () => {
    it("interroge l'authentification à la même adresse que la page", async () => {
        vi.stubEnv("VITE_API_URL", undefined)
        vi.resetModules()
        expect(window.location.origin).toBe("http://rayway.test")
        server.use(http.get(`${window.location.origin}/api/auth/get-session`, () =>
            HttpResponse.json({ user: { name: "Luffy" }, session: {} })))
        const { authClient } = await import("./auth-client")

        const { data } = await authClient.getSession()

        expect(data?.user.name).toBe("Luffy")
    })
})
