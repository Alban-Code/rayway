import type { CardListItemDto } from "@/api/cards"
import { CardDetailChips } from "@/components/cards/detail/CardDetailChips"
import { CardDetailEffects } from "@/components/cards/detail/CardDetailEffects"
import { CardDetailHeader } from "@/components/cards/detail/CardDetailHeader"
import { CardDetailStats } from "@/components/cards/detail/CardDetailStats"

type CardDetailPreviewProps = {
    card: CardListItemDto
    requestedLang: string
}

// Le détail d'une carte du catalogue, tel qu'il s'affiche au survol.
export function CardDetailPreview({ card, requestedLang }: CardDetailPreviewProps) {
    return (
        <div className="flex flex-col gap-3">
            <CardDetailHeader card={card} requestedLang={requestedLang} />
            <CardDetailStats card={card} />
            <CardDetailChips card={card} />
            <CardDetailEffects card={card} lang={card.language} requestedLang={requestedLang} />
        </div>
    )
}
