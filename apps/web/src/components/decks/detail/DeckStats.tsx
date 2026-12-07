import type { CSSProperties } from "react"
import type { DeckCardDto } from "@/api/decks"
import { CATEGORY_LABELS, categoryCounts, counterHistogram } from "@/lib/deckGrouping"
import { CostCurve } from "./CostCurve"

const CATEGORIES = ["Character", "Event", "Stage"] as const

type DeckStatsProps = {
    cards: DeckCardDto[]
}

export function DeckStats({ cards }: DeckStatsProps) {
    const categories = categoryCounts(cards)
    const counters = counterHistogram(cards)
    const withCounter = counters.reduce((n, b) => n + (b.value > 0 ? b.count : 0), 0)
    const total = CATEGORIES.reduce((n, c) => n + categories[c], 0)

    return (
        <div className="deck-stats">
            <section className="deck-stats__section">
                <h2 className="deck-stats__title">
                    Répartition
                    <span className="deck-stats__total">{total} cartes</span>
                </h2>
                <div className="deck-split" aria-hidden="true">
                    {CATEGORIES.map((c, i) => (
                        <span key={c} className="deck-split__seg" style={{ flexGrow: categories[c], '--i': i } as CSSProperties} />
                    ))}
                </div>
                <ul className="deck-split__list">
                    {CATEGORIES.map((c, i) => (
                        <li key={c} className="deck-split__row" style={{ '--i': i } as CSSProperties}>
                            <span className="deck-split__swatch" aria-hidden="true" />
                            <span className="deck-split__label">{CATEGORY_LABELS[c]}</span>
                            <span className="deck-split__value">{categories[c]}</span>
                            <span className="deck-split__pct">{total ? Math.round((categories[c] / total) * 100) : 0} %</span>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="deck-stats__section">
                <h2 className="deck-stats__title">Courbe de coût</h2>
                <CostCurve cards={cards} />
            </section>

            <section className="deck-stats__section">
                <h2 className="deck-stats__title">
                    Counters
                    <span className="deck-stats__total">{withCounter} cartes avec counter</span>
                </h2>
                <div className="deck-split" aria-hidden="true">
                    {counters.map((b, i) => (
                        <span key={b.value} className="deck-split__seg" style={{ flexGrow: b.count, '--i': i } as CSSProperties} />
                    ))}
                </div>
                <ul className="deck-split__list">
                    {counters.map((bucket, i) => (
                        <li key={bucket.value} className="deck-split__row" style={{ '--i': i } as CSSProperties}>
                            <span className="deck-split__swatch" aria-hidden="true" />
                            <span className="deck-split__label">{bucket.value === 0 ? "0" : `+${bucket.value}`}</span>
                            <span className="deck-split__value">{bucket.count}</span>
                            <span className="deck-split__pct">{total ? Math.round((bucket.count / total) * 100) : 0} %</span>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    )
}
