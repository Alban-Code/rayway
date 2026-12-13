import { describe, expect, it } from "vitest"
import { applyImposedFilters } from "./catalogFilters"

describe("applyImposedFilters", () => {
    it("sans filtre imposé, cherche ce que l'utilisateur a choisi", () => {
        expect(applyImposedFilters({ colors: ["Red"], category: "Event" }).searched).toEqual({ colors: ["Red"], category: ["Event"] })
        expect(applyImposedFilters({ colors: [], category: undefined }).searched).toEqual({ colors: [], category: undefined })
    })

    it("sans choix de l'utilisateur, cherche dans tout ce qui est imposé", () => {
        const imposed = { colors: ["Red", "Green"], categories: ["Character", "Event", "Stage"] } as const

        expect(applyImposedFilters({ colors: [], category: undefined }, imposed).searched).toEqual({
            colors: ["Red", "Green"], category: ["Character", "Event", "Stage"],
        })
    })

    it("laisse l'utilisateur restreindre les filtres imposés", () => {
        const imposed = { colors: ["Red", "Green"], categories: ["Character", "Event"] } as const

        expect(applyImposedFilters({ colors: ["Green"], category: "Event" }, imposed).searched).toEqual({ colors: ["Green"], category: ["Event"] })
    })

    it("ignore un choix hors des filtres imposés, par exemple venu de l'URL", () => {
        const imposed = { colors: ["Red"], categories: ["Character"] } as const
        const { selected, searched } = applyImposedFilters({ colors: ["Blue", "Red"], category: "Leader" }, imposed)

        expect(selected).toEqual({ colors: ["Red"], category: undefined })
        expect(searched).toEqual({ colors: ["Red"], category: ["Character"] })
    })
})
