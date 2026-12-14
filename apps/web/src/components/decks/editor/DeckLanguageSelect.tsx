import { useTranslation } from "react-i18next"
import { isLang, LANGUAGES, type LangCode } from "@/api/cards"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function DeckLanguageSelect({ value, onChange }: { value: LangCode, onChange: (value: LangCode) => void }) {
    const { t } = useTranslation()
    return (
        <div className="flex items-center justify-between gap-3">
            <label htmlFor="deck-language" className="text-sm font-medium">{t("editor.language")}</label>
            <Select value={value} onValueChange={(v) => { if (isLang(v)) onChange(v) }}>
                <SelectTrigger id="deck-language">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {LANGUAGES.map(({ code, label }) => (<SelectItem key={code} value={code}>{label}</SelectItem>))}
                </SelectContent>
            </Select>
        </div>
    )
}
