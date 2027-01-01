import { useTranslation } from "react-i18next"
import { CardCatalog } from "@/components/cards/CardCatalog";
import type { ImposedFilters } from "@/lib/catalogFilters";
import { languageOnly, type EditorHistoryState } from "@/lib/editorHistory";
import { useLocation, useNavigate } from "react-router";

const LEADERS_ONLY: ImposedFilters = { categories: ["Leader"] }

export function NewDeckPage() {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const { search } = useLocation()

    return (
        <CardCatalog
            title={t("cards.chooseLeader")}
            imposed={LEADERS_ONLY}
            onCardClick={(card) => navigate(
                // Seule la langue suit : les autres filtres valent pour les Leaders, l'éditeur les garde pour le retour.
                { pathname: `/decks/new/${card.code}`, search: languageOnly(search) },
                { state: { pickerSearch: search, leaderVariantCode: card.variants[0]?.variantCode } satisfies EditorHistoryState },
            )}
        />
    )
}
