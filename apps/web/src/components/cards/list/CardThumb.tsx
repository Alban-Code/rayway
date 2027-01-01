import type { CardListItemDto } from "@/api/cards"
import { shownLanguages } from "@/lib/shownLanguages"
import { idColorStyle } from "@/lib/idStyle"
import type { ReactNode } from "react"
import { Link, useLocation } from "react-router"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { CardDetailPreview } from "@/components/cards/detail/CardDetailPreview"
import { LangFallbackBadge } from "@/components/cards/LangFallbackBadge"
import { BannedBadge } from "@/components/cards/BannedBadge"
import { CardReadingPreview } from "./CardReadingPreview"
import { hasEffectText } from "@/lib/renderEffects"

// Ce qu'une page ajoute à une vignette cliquable.
export type ThumbState = {
    label?: string
    badge?: ReactNode
    // Le clic n'a plus d'effet, mais le détail reste visible au survol.
    disabled?: boolean
}

type CardThumbProps = ThumbState & {
    card: CardListItemDto
    requestedLang: string
    // Remplace l'ouverture du détail.
    onClick?: (card: CardListItemDto) => void
    // Survol limité à la lecture de l'effet, pour parcourir la grille sans gêne.
    readingPreview?: boolean
}

export function CardThumb({ card, requestedLang, onClick, label, badge, disabled, readingPreview }: CardThumbProps) {

    const imageUrl = card.variants[0]?.imageUrl
    const style = {
        ...idColorStyle(card.colors),
        ...(imageUrl ? { '--art-image': `url(${imageUrl})` } : {})
    }

    const location = useLocation()

    const face = (
        <>
            <div className={imageUrl ? "art has-image" : "art"} />
            <LangFallbackBadge requested={requestedLang} served={shownLanguages(card)} className="absolute top-1 left-1" />
            {card.banned && <BannedBadge className="absolute top-1 right-1" />}
            {badge}
        </>
    )


    const tile = onClick ? (
        <button type="button" aria-label={label ?? card.name} aria-disabled={disabled} onClick={() => onClick(card)} className="card-tile w-full aria-disabled:cursor-not-allowed aria-disabled:opacity-60" style={style}>
            {face}
        </button>
    ) : (
        <Link to={{ pathname: `/cards/${card.code}`, search: location.search }} className="card-tile" style={style}>
            {face}
        </Link>
    )

    if (readingPreview) {
        // Sans texte à lire, pas d'aperçu.
        if (!hasEffectText(card.effect) && !hasEffectText(card.triggerEffect)) return tile

        return (
            <HoverCard openDelay={150} closeDelay={0}>
                <HoverCardTrigger asChild>{tile}</HoverCardTrigger>
                <CardReadingPreview card={card} />
            </HoverCard>
        )
    }

    return (
        <HoverCard openDelay={300} closeDelay={100}>
            <HoverCardTrigger asChild>{tile}</HoverCardTrigger>
            <HoverCardContent side="right"
                align="start"
                sideOffset={8}
                // Au doigt, toucher la vignette ouvre la fiche : l'aperçu la recouvrirait.
                className="w-[min(22rem,90vw)] p-3 max-h-[80vh] overflow-y-auto [@media(hover:none)]:hidden"
                style={idColorStyle(card.colors)}
            >
                <CardDetailPreview card={card} requestedLang={requestedLang} />
            </HoverCardContent>
        </HoverCard>


    )
}