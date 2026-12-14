import { isLang, type LangCode } from "@/api/cards"

// Les langues de l'interface. En ajouter une : écrire locales/<code>.ts, puis la déclarer ici et dans resources.ts.
export const UI_LANGUAGES = [
    { code: "en", label: "English" },
    { code: "fr", label: "Français" },
] as const

export type UiLanguage = typeof UI_LANGUAGES[number]["code"]

export function isUiLanguage(value: string): value is UiLanguage {
    return UI_LANGUAGES.some(({ code }) => code === value)
}

// La langue de l'interface à l'ouverture : le choix mémorisé, sinon celle du navigateur, sinon l'anglais.
export function initialLanguage(stored: string | null, browser: string): UiLanguage {
    if (stored && isUiLanguage(stored)) return stored
    const primary = browser.split("-")[0].toLowerCase()
    return isUiLanguage(primary) ? primary : "en"
}

// La langue des cartes du catalogue : celle que demande l'adresse, sinon celle de l'interface.
export function catalogLanguage(requested: string | null, ui: string): LangCode {
    if (requested && isLang(requested)) return requested
    return isLang(ui) ? ui : "en"
}

// Les paramètres d'un lien vers des cartes dans la langue voulue. La langue n'est écrite que si l'adresse
// en montrerait une autre : sinon les cartes continuent de suivre la langue de l'interface.
export function withRequestedLanguage(search: string, lang: string, ui: string) {
    const params = new URLSearchParams(search)
    if (catalogLanguage(params.get("lang"), ui) !== lang) params.set("lang", lang)
    return params.toString()
}
