import { ApiError } from "@/api/client";
import { en } from "@/i18n/locales/en";
import type { ParseKeys } from "i18next";
import type { CreateDeckDto, DeckLeaderInputDto } from "@/api/decks";
import type { DeckLine } from "@/lib/deckEditing";
import { z } from "zod";

export const deckFieldsSchema = z.object({
    name: z.string().trim().min(1, "validation.deckName" satisfies ParseKeys),
    description: z.string().trim(),
})

export type DeckFields = z.infer<typeof deckFieldsSchema>

export function defaultDeckName(leaderName: string) {
    return `Deck ${leaderName}`
}

// Le deck entier tel que l'API l'attend.
export function buildDeckPayload(leader: DeckLeaderInputDto, fields: DeckFields, lines: DeckLine[], languageCode: string): CreateDeckDto {
    return {
        name: fields.name.trim(),
        description: fields.description.trim(),
        languageCode,
        leader,
        cards: lines.map(({ variantCode, languageCode, quantity }) => ({ variantCode, languageCode, quantity })),
    }
}

export function isSameDeck(a: CreateDeckDto, b: CreateDeckDto) {
    const comparable = ({ name, description, languageCode, leader, cards }: CreateDeckDto) => JSON.stringify([
        name, description, languageCode, leader.variantCode,
        cards.map((c) => `${c.variantCode} ${c.quantity}`).sort(),
    ])
    return comparable(a) === comparable(b)
}

export function saveErrorKey(error: unknown): ParseKeys {
    // fetch ne lève qu'en cas de panne réseau : toute réponse de l'API arrive en ApiError.
    if (!(error instanceof ApiError)) return "errors.network"
    if (error.status === 401) return "errors.sessionExpired"
    if (error.status === 429) return "errors.tooManyRequests"
    if (error.status >= 500) return "errors.server"
    const code = (error.body as { code?: string } | null | undefined)?.code
    return code && code in en.errors.deck ? `errors.deck.${code as keyof typeof en.errors.deck}` : "errors.requestRefused"
}
