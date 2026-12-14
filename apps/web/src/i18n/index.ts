import i18n from "i18next"
import { initReactI18next } from "react-i18next"
import { initialLanguage, type UiLanguage } from "./language"
import { resources } from "./resources"

const STORAGE_KEY = "rayway.lang"

// Le stockage peut être refusé par le navigateur : le choix ne dure alors que le temps de la visite.
function storedLanguage() {
    try { return localStorage.getItem(STORAGE_KEY) } catch { return null }
}

export function setUiLanguage(lang: UiLanguage) {
    try { localStorage.setItem(STORAGE_KEY, lang) } catch { /* voir storedLanguage */ }
    void i18n.changeLanguage(lang)
}

i18n.on("languageChanged", (lang) => { document.documentElement.lang = lang })

void i18n.use(initReactI18next).init({
    resources,
    lng: initialLanguage(storedLanguage(), navigator.language),
    fallbackLng: "en",
    // React échappe déjà le texte.
    interpolation: { escapeValue: false },
})

export default i18n
