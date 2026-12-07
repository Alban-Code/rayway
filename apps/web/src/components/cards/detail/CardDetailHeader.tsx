import type { CardListItemDto } from "@/api/cards"

type CardDetailHeaderProps = {
    card: CardListItemDto
}

export function CardDetailHeader({ card }: CardDetailHeaderProps) {
    return (
        <header className="flex flex-col gap-1">
            <h1 className="text-2xl font-display leading-tight">{card.name}</h1>
            <p className="flex flex-wrap items-baseline gap-x-3 text-sm text-muted-foreground">
                <span className="code text-[var(--color-accent)]">{card.code}</span>
                <span>{card.setCode}</span>
                <span>{card.rarity}</span>
            </p>
        </header>
    )
}