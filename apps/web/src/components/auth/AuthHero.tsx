import { useTranslation } from "react-i18next"
import { catalogLanguage } from "@/i18n/language"
import type { CSSProperties } from "react";
import { useCards } from "@/lib/hooks/useCards";

// Trois Leaders du catalogue ; tant qu'ils ne sont pas chargés, les cartes restent unies.
const FAN = [-1, 0, 1]

export function AuthHero() {
    const { t, i18n } = useTranslation()
    const { data } = useCards({ category: ["Leader"], limit: 24, lang: catalogLanguage(null, i18n.language) })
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
                <p>{t("auth.tagline")}</p>
            </div>
        </aside>
    )
}
