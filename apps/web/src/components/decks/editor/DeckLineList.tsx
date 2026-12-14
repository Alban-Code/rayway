import { useTranslation } from "react-i18next"
import { LangFallbackBadge } from "@/components/cards/LangFallbackBadge"
import { IllustrationPicker } from "@/components/decks/editor/IllustrationPicker"
import { CardDetailPreview } from "@/components/cards/detail/CardDetailPreview"
import { CardPile } from "@/components/decks/CardPile"
import { Button } from "@/components/ui/button"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { canAddCard, lineImageUrl, sortedLines, type DeckLine } from "@/lib/deckEditing"
import { idColorStyle } from "@/lib/idStyle"
import { pileTile } from "@/lib/pileTile"

type DeckLineListProps = {
    lines: DeckLine[]
    requestedLang: string
    onAdd: (variantCode: string) => void
    onRemove: (variantCode: string) => void
    onChangeIllustration: (fromVariantCode: string, toVariantCode: string, count: number) => void
}

export function DeckLineList({ lines, requestedLang, onAdd, onRemove, onChangeIllustration }: DeckLineListProps) {
    const { t } = useTranslation()
    if (lines.length === 0) return <p className="p-4 text-sm text-muted-foreground">{t("editor.emptyList")}</p>

    return (
        <ul className="deck-pile-grid">
            {sortedLines(lines).map((line) => {
                const { card, variantCode, languageCode, quantity } = line
                const { className, style } = pileTile(card.colors, lineImageUrl(line))

                return (
                    <li key={variantCode} className="deck-pile">
                        <HoverCard openDelay={300} closeDelay={100}>
                            <HoverCardTrigger asChild>
                                {/* Focusable pour que le détail s'ouvre aussi au clavier. */}
                                <div tabIndex={0} role="img" aria-label={`${card.name}, ×${quantity}`} className={className} style={style}>
                                    <CardPile quantity={quantity} />
                                </div>
                            </HoverCardTrigger>
                            <HoverCardContent
                                side="left"
                                align="start"
                                sideOffset={8}
                                className="w-[460px] p-3 max-h-[80vh] overflow-y-auto"
                                style={idColorStyle(card.colors)}
                            >
                                <CardDetailPreview card={card} requestedLang={requestedLang} />
                            </HoverCardContent>
                        </HoverCard>
                        <div className="deck-pile__controls">
                            <LangFallbackBadge requested={requestedLang} served={[card.language, languageCode]} />
                            <IllustrationPicker lines={lines} line={line} onChange={onChangeIllustration} />
                            <Button type="button" variant="outline" size="icon-sm" aria-label={t("editor.removeCopy", { name: card.name })} onClick={() => onRemove(variantCode)}>−</Button>
                            <Button type="button" variant="outline" size="icon-sm" aria-label={t("editor.addCopy", { name: card.name })} disabled={!canAddCard(lines, card)} onClick={() => onAdd(variantCode)}>+</Button>
                        </div>
                    </li>
                )
            })}
        </ul>
    )
}
