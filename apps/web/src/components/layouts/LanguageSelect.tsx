import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { setUiLanguage } from "@/i18n"
import { isUiLanguage, UI_LANGUAGES } from "@/i18n/language"
import { useTranslation } from "react-i18next"

export function LanguageSelect() {
    const { t, i18n } = useTranslation()

    return (
        <Select value={i18n.language} onValueChange={(v) => { if (isUiLanguage(v)) setUiLanguage(v) }}>
            <SelectTrigger size="sm" aria-label={t("language.interface")}>
                {/* SelectValue est nécessaire : le menu se place par rapport à lui. */}
                <SelectValue><span className="uppercase">{i18n.language}</span></SelectValue>
            </SelectTrigger>
            <SelectContent>
                {UI_LANGUAGES.map(({ code, label }) => (<SelectItem key={code} value={code} lang={code}>{label}</SelectItem>))}
            </SelectContent>
        </Select>
    )
}
