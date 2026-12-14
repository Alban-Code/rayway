import type { CSSProperties } from "react";
import { useCards } from "@/lib/hooks/useCards";

// Trois Leaders du catalogue ; tant qu'ils ne sont pas chargés, les cartes restent unies.
const FAN = [-1, 0, 1]

export function AuthHero() {
    const { data } = useCards({ category: ["Leader"], limit: 24 })
    const images = data?.items.map((card) => card.variants[0]?.imageUrl).filter(Boolean) ?? []

    return (
        <aside className="auth-hero">
            <div className="auth-fan" aria-hidden="true">
                {FAN.map((position, i) => (
                    <div
                        key={position}
                        className="auth-fan__card"
                        style={{ "--i": position, ...(images[i] ? { backgroundImage: `url(${images[i]})` } : {}) } as CSSProperties}
                    />
                ))}
            </div>
            <div className="auth-brand">
                <h1>Rayway</h1>
                <p>Your One Piece decks, in one place.</p>
            </div>
        </aside>
    )
}
