import { useTranslation } from "react-i18next"
import { isLegality, LEGALITIES } from "@/api/cards"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useCardsFilter } from "@/lib/hooks/useCardsFilter"

// La valeur qui ne filtre rien : une liste déroulante ne sait pas en proposer une vide.
const ALL = "all"

export function LegalityFilter() {
    const { t } = useTranslation()
    const { legality, setLegalityFilter } = useCardsFilter()

    return (
        <Select value={legality ?? ALL} onValueChange={(v) => setLegalityFilter(isLegality(v) ? v : undefined)}>
            <SelectTrigger aria-label={t("filters.legality")} className="w-full">
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value={ALL}>{t("filters.legalities.all")}</SelectItem>
                {LEGALITIES.map((value) => (<SelectItem key={value} value={value}>{t(`filters.legalities.${value}`)}</SelectItem>))}
            </SelectContent>
        </Select>
    )
}
