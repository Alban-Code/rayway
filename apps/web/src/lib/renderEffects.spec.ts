// @vitest-environment jsdom
import { createElement, Fragment } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { hasEffectText, renderEffect } from "./renderEffects"

const html = (raw: string) => renderToStaticMarkup(createElement(Fragment, null, renderEffect(raw)))

describe("hasEffectText", () => {
    it("tient le tiret des cartes sans effet pour une absence de texte", () => {
        expect([null, "", "-"].some(hasEffectText)).toBe(false)
        expect(hasEffectText("[Blocker]")).toBe(true)
    })
})

describe("renderEffect", () => {
    it.each([
        ["On Play", "timing"], ["En attaquant", "timing"], ["Activation&nbsp;: Principale", "timing"], ["En bloquant", "timing"],
        ["Once Per Turn", "once"], ["Une fois par tour", "once"],
        ["Counter", "counter"], ["Contre", "counter"],
        ["Trigger", "trigger"], ["Déclenchement", "trigger"],
        ["Blocker", "ability"], ["Initiative : Personnage", "ability"], ["Exil", "ability"],
        ["DON!! x1", "don"], ["DON!!x1", "don"],
    ])("colore le mot-clé [%s] comme sur la carte", (label, kind) => {
        expect(html(`[${label}]`)).toContain(`class="fx-kw fx-kw--${kind}"`)
    })

    const textOf = (markup: string) => new DOMParser().parseFromString(markup, "text/html").body.textContent
    const lines = (raw: string) => textOf(html(raw)).split("\n").map((l) => l.trim())

    it("ouvre une ligne à chaque nouvelle capacité", () => {
        expect(lines("Selon les règles. [DON!! x1] [En attaquant] Piochez.")).toEqual(["Selon les règles.", "DON!! x1 En attaquant Piochez."])
        expect(lines("[Blocker] (You may rest this card.) [On Play] Draw.")).toEqual(["Blocker (You may rest this card.)", "On Play Draw."])
        expect(lines("[Blocker] [On K.O.] Draw.")).toEqual(["Blocker", "On K.O. Draw."])
    })

    it("garde sur la même ligne les mots-clés liés ou cités dans une phrase", () => {
        for (const raw of ["[On Play]/[When Attacking] Draw.", "Activate this card's [Main] effect.", "gains [Rush], [Banish] or [Blocker]."]) {
            expect(lines(raw)).toHaveLength(1)
        }
    })

    it("n'ajoute pas de ligne vide à un retour déjà présent", () => {
        expect(lines("Draw.<br>[On Play] Draw.")).toHaveLength(2)
    })

    it("laisse un nom cité en texte normal, entre crochets", () => {
        expect(html("votre [Baggy].")).toBe("votre [Baggy].")
    })

    it("ne propose au survol que les noms et les types, pas les mots-clés", () => {
        const seen: string[] = []
        renderEffect("[On Play] [Baggy] {Land of Wano}", (kind, label, node) => { seen.push(`${kind}:${label}`); return node })
        expect(seen).toEqual(["name:Baggy", "type:Land of Wano"])
    })
})
