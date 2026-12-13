import type { CardListItemDto } from "@/api/cards"
import { shownLanguages } from "@/lib/shownLanguages"
import { idColorStyle } from "@/lib/idStyle"
import { Link, useLocation } from "react-router"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { CardDetailHeader } from "@/components/cards/detail/CardDetailHeader"
import { CardDetailStats } from "@/components/cards/detail/CardDetailStats"
import { CardDetailChips } from "@/components/cards/detail/CardDetailChips"
import { CardDetailEffects } from "@/components/cards/detail/CardDetailEffects"
import { LangFallbackBadge } from "@/components/cards/LangFallbackBadge"

type CardThumbProps = {
    card: CardListItemDto
    requestedLang: string
}

export function CardThumb({ card, requestedLang }: CardThumbProps) {

    const imageUrl = card.variants[0]?.imageUrl
    const style = {
        ...idColorStyle(card.colors),
        ...(imageUrl ? { '--art-image': `url(${imageUrl})` } : {})
    }

    const location = useLocation()


    return (
        <HoverCard openDelay={300} closeDelay={100}>
            <HoverCardTrigger asChild>
                <Link to={{ pathname: `/cards/${card.code}`, search: location.search }} className="card-tile" style={style}>
                    <div className={imageUrl ? "art has-image" : "art"} />
                    <LangFallbackBadge requested={requestedLang} served={shownLanguages(card)} className="absolute top-1 left-1" />
                </Link>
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