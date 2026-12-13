import { CardCatalog } from "@/components/cards/CardCatalog";
import type { ImposedFilters } from "@/lib/catalogFilters";
import { useLocation, useNavigate } from "react-router";

const LEADERS_ONLY: ImposedFilters = { categories: ["Leader"] }

export function NewDeckPage() {
    const navigate = useNavigate()
    const { search } = useLocation()

    return (
        <CardCatalog
            title="Choisissez un Leader"
            imposed={LEADERS_ONLY}
            // la recherche suit dans l'éditeur : la langue y sert, et le retour retrouve les filtres
            onCardClick={(card) => navigate({ pathname: `/decks/new/${card.code}`, search })}
        />
    )
}
