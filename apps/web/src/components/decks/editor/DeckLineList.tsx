import { IllustrationPicker } from "@/components/decks/editor/IllustrationPicker"
import { Button } from "@/components/ui/button"
import { sortedLines, type DeckLine } from "@/lib/deckEditing"

type DeckLineListProps = {
    lines: DeckLine[]
    onRemove: (variantCode: string) => void
    onChangeIllustration: (fromVariantCode: string, toVariantCode: string, count: number) => void
}

export function DeckLineList({ lines, onRemove, onChangeIllustration }: DeckLineListProps) {
    if (lines.length === 0) return <p className="p-4 text-sm text-muted-foreground">Cliquez sur une carte du catalogue pour l'ajouter.</p>

    return (
        <ul>
            {sortedLines(lines).map((line) => {
                const { card, variantCode, quantity } = line
                return (
                    <li key={variantCode} className="flex items-center gap-3 px-4 py-1.5 border-b border-border">
                        <span className="code text-sm font-semibold w-6">×{quantity}</span>
                        <span className="flex-1 min-w-0">
                            <span className="block truncate text-sm">{card.name}</span>
                            <span className="code text-xs text-muted-foreground">{variantCode}{card.cost !== null && ` · coût ${card.cost}`}</span>
                        </span>
                        <IllustrationPicker lines={lines} line={line} onChange={onChangeIllustration} />
                        <Button type="button" variant="outline" size="icon-sm" aria-label={`Retirer un exemplaire de ${card.name}`} onClick={() => onRemove(variantCode)}>−</Button>
                    </li>
                )
            })}
        </ul>
    )
}
