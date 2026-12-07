import { describe, expect, it } from "vitest"
import { mentionFilters } from "./mentionFilters"

describe("mentionFilters", () => {
    it("catégorie, coût et exclusion depuis un effet de recherche", () => {
        const after = " type Character card with a cost of 5 or less other than [Kouzuki Hiyori] from your hand. Then, draw 1 card."
        expect(mentionFilters("Play up to 1 ", after)).toEqual({
            category: "Character", costs: [0, 1, 2, 3, 4, 5], excludeNames: ["Kouzuki Hiyori"],
        })
    })
    it("« Leader has the {X} type » vise les Leaders", () => {
        expect(mentionFilters("If your Leader has the ", " type, draw 1.")).toEqual({ category: "Leader" })
    })
    it("« {A} or {B} type Event » sur le premier jeton", () => {
        expect(mentionFilters("", " or {B} type Event with a cost of 2 or more")).toEqual({ category: "Event", costs: [2, 3, 4, 5, 6, 7, 8, 9, 10] })
    })
    it("rien d'exploitable : type seul", () => {
        expect(mentionFilters("all of your ", " type Characters gain +1000")).toEqual({ category: "Character" })
        expect(mentionFilters("with the ", " attribute")).toEqual({})
    })
    it("français : catégorie avant, coût et exclusion après", () => {
        expect(mentionFilters("Jouez jusqu'à 1 carte Personnage de ", "")).toEqual({}) // pas encore « de type {X} »
        expect(mentionFilters("Jouez jusqu'à 1 carte Personnage de type ", " de votre main ayant un coût de 4 ou moins.")).toEqual({
            category: "Character", costs: [0, 1, 2, 3, 4],
        })
        expect(mentionFilters("révélez jusqu'à 1 carte de type ", " autre que [Qu'ils viennent !! On les attend, enfin] et ajoutez-la à votre main.")).toEqual({
            excludeNames: ["Qu'ils viennent !! On les attend, enfin"],
        })
        expect(mentionFilters("Si votre Leader est de type ", ", ce Personnage gagne [Bloqueur]")).toEqual({ category: "Leader" })
        expect(mentionFilters("dressez jusqu'à 1 de vos Personnages de type ", " autre que [Bartolomeo].")).toEqual({
            category: "Character", excludeNames: ["Bartolomeo"],
        })
    })
})
