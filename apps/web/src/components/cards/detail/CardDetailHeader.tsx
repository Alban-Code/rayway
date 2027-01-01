import { useTranslation } from "react-i18next"
import type { CardListItemDto } from "@/api/cards"
import { BannedBadge } from "@/components/cards/BannedBadge"
import { shownLanguages } from "@/lib/shownLanguages"
import { LangFallbackBadge } from "@/components/cards/LangFallbackBadge"

type CardDetailHeaderProps = {
    card: CardListItemDto
    requestedLang: string
}

export function CardDetailHeader({ card, requestedLang }: CardDetailHeaderProps) {
    const { t } = useTranslation()
    return (
        <header className="flex flex-col gap-1">
            <h1 className="text-2xl font-display leading-tight">{card.name}</h1>
            <p className="flex flex-wrap items-baseline gap-x-3 text-sm text-muted-foreground">
                <span className="code text-foreground">{card.code}</span>
                <span>{card.setCode}</span>
                <span>{card.rarity}</span>
                {card.block !== null && <span>{t("filters.block", { value: card.block })}</span>}
                <LangFallbackBadge requested={requestedLang} served={shownLanguages(card)} />
                {card.banned && <BannedBadge />}
            </p>
            {card.bannedPairs.map(({ code, name }) => (
                <p key={code} className="text-sm text-destructive">{t("cards.bannedWith", { name, code })}</p>
            ))}
        </header>
    )
}