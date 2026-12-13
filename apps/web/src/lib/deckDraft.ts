import type { CardListItemDto } from "@/api/cards";
import { ApiError } from "@/api/client";
import type { CreateDeckDto, DeckLeaderInputDto } from "@/api/decks";
import type { DeckLine } from "@/lib/deckEditing";
import { z } from "zod";

export const deckFieldsSchema = z.object({
    name: z.string().trim().min(1, "Donnez un nom à votre deck"),
    description: z.string().trim(),
})

export type DeckFields = z.infer<typeof deckFieldsSchema>

export function defaultDeckName(leaderName: string) {
    return `Deck ${leaderName}`
}

// Le Leader tel qu'enregistré ; null s'il n'a aucune illustration.
export function leaderInput(leader: CardListItemDto): DeckLeaderInputDto | null {
    // La première illustration est la normale ; sa langue vaut « en » quand elle est en repli.
    const variant = leader.variants[0]
    return variant ? { variantCode: variant.variantCode, languageCode: variant.language } : null
}

// Le deck entier tel que l'API l'attend.
export function buildDeckPayload(leader: DeckLeaderInputDto, fields: DeckFields, lines: DeckLine[]): CreateDeckDto {
    return {
        name: fields.name.trim(),
        description: fields.description.trim(),
        leader,
        cards: lines.map(({ variantCode, languageCode, quantity }) => ({ variantCode, languageCode, quantity })),
    }
}

export function isSameDeck(a: CreateDeckDto, b: CreateDeckDto) {
    const comparable = ({ name, description, leader, cards }: CreateDeckDto) => JSON.stringify([
        name, description, leader.variantCode, leader.languageCode,
        cards.map((c) => `${c.variantCode} ${c.languageCode} ${c.quantity}`).sort(),
    ])
    return comparable(a) === comparable(b)
}

export function saveErrorMessage(error: unknown) {
    // fetch ne lève qu'en cas de panne réseau : toute réponse de l'API arrive en ApiError.
    if (!(error instanceof ApiError)) return "Impossible de joindre le serveur. Vérifiez votre connexion, puis réessayez."
    if (error.status === 401) return "Votre session a expiré. Reconnectez-vous dans un autre onglet, puis réessayez."
    if (error.status >= 500) return "Le serveur a rencontré une erreur. Réessayez dans un instant."
    return error.message
}
