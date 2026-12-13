import type { CardListItemDto } from "@/api/cards";
import type { DeckLeaderInputDto } from "@/api/decks";
import type { DeckFields } from "@/lib/deckDraft";
import type { DeckLine } from "@/lib/deckEditing";

// Le deck tel qu'au dernier enregistrement.
export type SavedDeck = {
    deckId: string
    fields: DeckFields
    languageCode: string
    leader: DeckLeaderInputDto
    // Le Leader a pu être changé dans l'éditeur : il n'est alors plus celui de l'adresse.
    leaderCard?: CardListItemDto
    lines: DeckLine[]
}

// Ce que l'éditeur garde dans l'historique du navigateur.
export type EditorHistoryState = {
    // Filtres de la grille des Leaders, pour les retrouver au retour.
    pickerSearch?: string
    // Revenir sur l'éditeur reprend ce deck au lieu d'en créer un second.
    saved?: SavedDeck
}

export function languageOnly(search: string) {
    const lang = new URLSearchParams(search).get("lang")
    return lang ? `?${new URLSearchParams({ lang })}` : ""
}

export function leaderPickerSearch(pickerSearch: string | undefined, editorSearch: string) {
    const params = new URLSearchParams(pickerSearch)
    const lang = new URLSearchParams(editorSearch).get("lang")
    if (lang) params.set("lang", lang)
    else params.delete("lang")
    return params.size ? `?${params}` : ""
}
