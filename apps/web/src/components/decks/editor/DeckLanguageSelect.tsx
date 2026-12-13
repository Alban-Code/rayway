import { isLang, LANGUAGES, type LangCode } from "@/api/cards"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function DeckLanguageSelect({ value, onChange }: { value: LangCode, onChange: (value: LangCode) => void }) {
    return (
        <div className="flex items-center justify-between gap-3">
            <label htmlFor="deck-language" className="text-sm font-medium">Langue du deck</label>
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
