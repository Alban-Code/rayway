import type { UiLanguage } from "./language"
import { en } from "./locales/en"
import { fr } from "./locales/fr"

// Une traduction complète a les mêmes clés que l'anglais. Une clé qui manque s'affiche en anglais.
export type Translations = typeof en

export const resources = {
    en: { translation: en },
    fr: { translation: fr },
} satisfies Record<UiLanguage, { translation: Translations }>
