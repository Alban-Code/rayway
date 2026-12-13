import { LangFallbackBadge } from "@/components/cards/LangFallbackBadge"
import { Button } from "@/components/ui/button"
import { sortedLines, type DeckLine } from "@/lib/deckEditing"

type DeckLineListProps = {
    lines: DeckLine[]
    lang: string
    onRemove: (variantCode: string) => void
}

export function DeckLineList({ lines, lang, onRemove }: DeckLineListProps) {
    if (lines.length === 0) return <p className="p-4 text-sm text-muted-foreground">Cliquez sur une carte du catalogue pour l'ajouter.</p>

    return (
        <ul>
            {sortedLines(lines).map(({ card, variantCode, languageCode, quantity }) => (
                <li key={variantCode} className="flex items-center gap-3 px-4 py-1.5 border-b border-border">
                    <span className="code text-sm font-semibold w-6">×{quantity}</span>
                    <span className="flex-1 min-w-0">
                        <span className="block truncate text-sm">{card.name}</span>
                        <span className="code text-xs text-muted-foreground">{variantCode}{card.cost !== null && ` · coût ${card.cost}`}</span>
                    </span>
                    <LangFallbackBadge requested={lang} served={[card.language, languageCode]} />
                    <Button type="button" variant="outline" size="icon-sm" aria-label={`Retirer un exemplaire de ${card.name}`} onClick={() => onRemove(variantCode)}>−</Button>
                </li>
            ))}
        </ul>
    )
}
