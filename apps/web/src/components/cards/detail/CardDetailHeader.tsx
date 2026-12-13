import type { CardListItemDto } from "@/api/cards"
import { shownLanguages } from "@/lib/shownLanguages"
import { LangFallbackBadge } from "@/components/cards/LangFallbackBadge"

type CardDetailHeaderProps = {
    card: CardListItemDto
    requestedLang: string
}

export function CardDetailHeader({ card, requestedLang }: CardDetailHeaderProps) {
    return (
        <header className="flex flex-col gap-1">
            <h1 className="text-2xl font-display leading-tight">{card.name}</h1>
            <p className="flex flex-wrap items-baseline gap-x-3 text-sm text-muted-foreground">
                <span className="code text-[var(--color-accent)]">{card.code}</span>
                <span>{card.setCode}</span>
                <span>{card.rarity}</span>
                <LangFallbackBadge requested={requestedLang} served={shownLanguages(card)} />
            </p>
        </header>
    )
}