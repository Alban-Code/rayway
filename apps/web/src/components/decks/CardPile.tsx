import type { CSSProperties } from "react"

// How many offset copies fan out behind the front face at most.
const MAX_PILE_LAYERS = 3

// Le contenu d'une pile d'exemplaires, à placer dans un élément habillé par pileTile.
export function CardPile({ quantity }: { quantity: number }) {
    const pileLayers = Math.min(quantity - 1, MAX_PILE_LAYERS)

    return (
        <>
            {Array.from({ length: pileLayers }).map((_, i) => (
                <div
                    key={i}
                    className="deck-card-tile__layer"
                    style={{ '--i': i + 1 } as CSSProperties}
                />
            ))}
            <div className="deck-card-tile__face" />
            <span className="deck-card-tile__qty">×{quantity}</span>
        </>
    )
}
