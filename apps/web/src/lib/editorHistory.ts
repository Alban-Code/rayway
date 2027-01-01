import type { DeckLeaderInputDto } from "@/api/decks";
import type { DeckFields } from "@/lib/deckDraft";
import type { DeckLine } from "@/lib/deckEditing";

// Le deck tel qu'au dernier enregistrement.
export type SavedDeck = {
    deckId: string
    fields: DeckFields
    languageCode: string
    leader: DeckLeaderInputDto
    lines: DeckLine[]
}

// Ce que l'éditeur garde dans l'historique du navigateur.
export type EditorHistoryState = {
    // Filtres de la grille des Leaders, pour les retrouver au retour.
    pickerSearch?: string
    // L'illustration montrée par la vignette du Leader : un filtre par extension peut en choisir une autre que la normale.
    leaderVariantCode?: string
    // Revenir sur l'éditeur d'un nouveau deck déjà enregistré le rouvre depuis le serveur, au lieu d'en créer un second.
    savedDeckId?: string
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

export function withLanguage(search: string, lang: string) {
    const params = new URLSearchParams(search)
    params.set("lang", lang)
    return `?${params}`
}
