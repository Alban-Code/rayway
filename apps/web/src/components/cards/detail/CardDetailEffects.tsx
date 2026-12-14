import { useTranslation } from "react-i18next"
import type { CardListItemDto } from "@/api/cards"
import { EffectText } from "./EffectText"

// Structural prop: any card-like carrying the two effect texts (CardListItemDto
// or DeckCardDto) can reuse this presentational block.
type CardDetailEffectsProps = {
    card: Pick<CardListItemDto, "effect" | "triggerEffect">
    lang?: string
    // Langue demandée par le visiteur, si elle diffère de celle du texte (repli sur l'anglais).
    requestedLang?: string
}

export function CardDetailEffects({ card, lang = "en", requestedLang = lang }: CardDetailEffectsProps) {
    const { t } = useTranslation()
    if (!card.effect && !card.triggerEffect) return null

    return (
        <div className="flex flex-col gap-3">
            {card.effect && (
                <section className="px-3.5 py-3 bg-card border border-border">
                    <h3 className="text-sm text-muted-foreground font-medium mb-1.5">{t("cards.effect")}</h3>
                    <p className="text-[12.5px] leading-[1.55] whitespace-pre-line"><EffectText text={card.effect} lang={lang} requestedLang={requestedLang} /></p>
                </section>
            )}
            {card.triggerEffect && (
                <section className="px-3.5 py-3 bg-card border border-border">
                    <h3 className="text-sm text-muted-foreground font-medium mb-1.5">{t("cards.trigger")}</h3>
                    <p className="text-[12.5px] leading-[1.55] whitespace-pre-line"><EffectText text={card.triggerEffect} lang={lang} requestedLang={requestedLang} /></p>
                </section>
            )}
        </div>
    )
}