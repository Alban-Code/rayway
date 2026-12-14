import { useTranslation } from "react-i18next"
import type { DeckCardDto } from "@/api/decks"
import { DeckCardTile } from "./DeckCardTile"
import { groupByCategory } from "@/lib/deckGrouping";

type DeckCardGridProps = {
    cards: DeckCardDto[]
}

export function DeckCardGrid({ cards }: DeckCardGridProps) {
    const { t } = useTranslation()
    return (
        <div className="deck-sections">
            {groupByCategory(cards).map(({ category, cards: group }) => (
                <section key={category} className="deck-section">
                    <h2 className="deck-section__title">
                        {t(`game.categoriesPlural.${category}`)}
                        <span className="deck-section__count">{group.reduce((n, c) => n + c.quantity, 0)}</span>
                    </h2>
                    <div className="deck-card-grid">
                        {group.map((card) => (<DeckCardTile key={card.variant.variantCode} card={card} />))}
                    </div>
                </section>
            ))}
        </div>
    )
}
