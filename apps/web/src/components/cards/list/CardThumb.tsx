import type { CardListItemDto } from "@/api/cards"
import { shownLanguages } from "@/lib/shownLanguages"
import { idColorStyle } from "@/lib/idStyle"
import type { ReactNode } from "react"
import { Link, useLocation } from "react-router"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { CardDetailHeader } from "@/components/cards/detail/CardDetailHeader"
import { CardDetailStats } from "@/components/cards/detail/CardDetailStats"
import { CardDetailChips } from "@/components/cards/detail/CardDetailChips"
import { CardDetailEffects } from "@/components/cards/detail/CardDetailEffects"
import { LangFallbackBadge } from "@/components/cards/LangFallbackBadge"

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
}

export function CardThumb({ card, requestedLang, onClick, label, badge, disabled }: CardThumbProps) {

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
            {badge}
        </>
    )


    return (
        <HoverCard openDelay={300} closeDelay={100}>
            <HoverCardTrigger asChild>
                {onClick ? (
                    <button type="button" aria-label={label ?? card.name} aria-disabled={disabled} onClick={() => onClick(card)} className="card-tile w-full aria-disabled:cursor-not-allowed aria-disabled:opacity-60" style={style}>
                        {face}
                    </button>
                ) : (
                    <Link to={{ pathname: `/cards/${card.code}`, search: location.search }} className="card-tile" style={style}>
                        {face}
                    </Link>
                )}
            </HoverCardTrigger>
            <HoverCardContent side="right"
                align="start"
                sideOffset={8}
                className="w-[460px] p-3 max-h-[80vh] overflow-y-auto"
                style={idColorStyle(card.colors)}
            >
                <div className="flex gap-3">

                    <div className="flex-1 min-w-0 flex flex-col gap-3">
                        <CardDetailHeader card={card} requestedLang={requestedLang} />
                        <CardDetailStats card={card} />
                        <CardDetailChips card={card} />
                        <CardDetailEffects card={card} lang={card.language} requestedLang={requestedLang} />
                    </div>
                </div>
            </HoverCardContent>
        </HoverCard>


    )
}