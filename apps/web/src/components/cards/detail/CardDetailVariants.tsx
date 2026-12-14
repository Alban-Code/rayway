import { useTranslation } from "react-i18next"
import type { CardListItemDto } from "@/api/cards"
import { LangFallbackBadge } from "@/components/cards/LangFallbackBadge"

type CardDetailVariantsProps = {
    card: CardListItemDto
    requestedLang: string
}

export function CardDetailVariants({ card, requestedLang }: CardDetailVariantsProps) {
    const { t } = useTranslation()
    if (card.variants.length === 0) return null

    return (
        <section className="px-3.5 py-3 bg-card border border-border flex flex-col gap-2.5">
            <h3 className="text-sm text-muted-foreground font-medium">
                {t("cards.variants", { count: card.variants.length })}
            </h3>
            <ul className="grid grid-cols-4 gap-2">
                {card.variants.map(v => (
                    <li
                        key={v.variantCode}
                        className="group relative aspect-[0.715/1] overflow-hidden rounded-[var(--radius-game-card)] border border-border bg-background"
                        title={[v.variantCode, t(`game.variants.${v.variantType}`), v.isPromo && t("game.promo"), v.isStarter && t("game.starter")].filter(Boolean).join(', ')}
                    >
                        {v.imageUrl ? (
                            <img
                                src={v.imageUrl}
                                alt={v.variantCode}
                                loading="lazy"
                                className="absolute inset-0 w-full h-full object-cover"
                            />
                        ) : (
                            <div className="absolute inset-0 bg-muted" />
                        )}
                        <LangFallbackBadge requested={requestedLang} served={[v.language]} className="absolute top-1 left-1" />
                        <div className="absolute inset-x-0 bottom-0 px-1 py-0.5 bg-black/80 text-foreground text-xs font-medium text-center">
                            {t(`game.variants.${v.variantType}`)}
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    )
}