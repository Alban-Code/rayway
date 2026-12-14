import { useTranslation } from "react-i18next"
import { LangFallbackBadge } from "@/components/cards/LangFallbackBadge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import type { DeckLine } from "@/lib/deckEditing"
import { useCardsFilter } from "@/lib/hooks/useCardsFilter"
import { Image01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

type IllustrationPickerProps = {
    lines: DeckLine[]
    // La ligne dont on change l'illustration.
    line: DeckLine
    onChange: (fromVariantCode: string, toVariantCode: string, count: number) => void
}

export function IllustrationPicker({ lines, line, onChange }: IllustrationPickerProps) {
    const { lang } = useCardsFilter()
    const { t } = useTranslation()
    const { card, variantCode, quantity } = line

    if (card.variants.length < 2) return null

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button type="button" variant="outline" size="icon-sm" title={t("editor.changeIllustration")} aria-label={t("editor.changeIllustrationOf", { name: card.name, variant: variantCode })}>
                    <HugeiconsIcon icon={Image01Icon} strokeWidth={2} />
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{t("editor.illustrationsOf", { name: card.name })}</DialogTitle>
                    <DialogDescription>{t("editor.illustrationHint", { variant: variantCode })}</DialogDescription>
                </DialogHeader>
                <ul className="grid grid-cols-3 gap-3 max-h-[65vh] overflow-y-auto p-1">
                    {card.variants.map((variant) => {
                        const current = variant.variantCode === variantCode
                        const copies = lines.find((l) => l.variantCode === variant.variantCode)?.quantity ?? 0
                        return (
                            <li key={variant.variantCode} className="flex flex-col gap-1">
                                <button
                                    type="button"
                                    disabled={current}
                                    aria-label={t("editor.moveOne", { variant: variant.variantCode, count: copies })}
                                    onClick={() => onChange(variantCode, variant.variantCode, 1)}
                                    className={`relative aspect-[0.715/1] overflow-hidden rounded-[var(--radius-game-card)] border-2 bg-muted enabled:cursor-pointer ${current ? "border-primary ring-2 ring-primary" : "border-border"}`}
                                >
                                    {variant.imageUrl && <img src={variant.imageUrl} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />}
                                    <LangFallbackBadge requested={lang} served={[variant.language]} className="absolute top-1 left-1" />
                                    {copies > 0 && <span className="code absolute bottom-1 right-1 rounded-full bg-primary text-primary-foreground text-sm font-semibold px-2">×{copies}</span>}
                                </button>
                                <span className="code text-center">{variant.variantCode}</span>
                                {!current && quantity > 1 && (
                                    <Button type="button" variant="outline" size="xs" onClick={() => onChange(variantCode, variant.variantCode, quantity)}>
                                        {t("editor.moveAll", { count: quantity })}
                                    </Button>
                                )}
                            </li>
                        )
                    })}
                </ul>
            </DialogContent>
        </Dialog>
    )
}
