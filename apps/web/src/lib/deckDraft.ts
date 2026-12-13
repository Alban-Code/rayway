import type { CardListItemDto } from "@/api/cards";
import { ApiError } from "@/api/client";
import type { CreateDeckDto } from "@/api/decks";
import { z } from "zod";

export const deckFieldsSchema = z.object({
    name: z.string().trim().min(1, "Donnez un nom à votre deck"),
    description: z.string().trim(),
})

export type DeckFields = z.infer<typeof deckFieldsSchema>

export function defaultDeckName(leaderName: string) {
    return `Deck ${leaderName}`
}

// Le deck entier tel que l'API l'attend ; null si le Leader n'a aucune illustration à enregistrer.
export function buildDeckPayload(leader: CardListItemDto, fields: DeckFields): CreateDeckDto | null {
    // La première illustration est la normale ; sa langue vaut « en » quand elle est en repli.
    const variant = leader.variants[0]
    if (!variant) return null

    return {
        name: fields.name,
        description: fields.description,
        leader: { variantCode: variant.variantCode, languageCode: variant.language },
        cards: [],
    }
}

export function saveErrorMessage(error: unknown) {
    // fetch ne lève qu'en cas de panne réseau : toute réponse de l'API arrive en ApiError.
    if (!(error instanceof ApiError)) return "Impossible de joindre le serveur. Vérifiez votre connexion, puis réessayez."
    if (error.status === 401) return "Votre session a expiré. Reconnectez-vous dans un autre onglet, puis réessayez."
    if (error.status >= 500) return "Le serveur a rencontré une erreur. Réessayez dans un instant."
    return error.message
}
