import type { CardListItemDto } from "@/api/cards"
import { HoverCardContent } from "@/components/ui/hover-card"
import { hasEffectText, renderEffect } from "@/lib/renderEffects"

// Aperçu de lecture : l'effet seul, que la souris traverse. Rien n'y est survolable ni cliquable.
export function CardReadingPreview({ card }: { card: CardListItemDto }) {
    return (
        <HoverCardContent side="right"
            align="start"
            sideOffset={8}
            collisionPadding={8}
            className="reading-preview [@media(hover:none)]:hidden pointer-events-none w-max min-w-70 max-w-100 p-4 flex flex-col gap-2 text-[15px] leading-relaxed"
        >
            <h2 className="text-lg font-display leading-tight">{card.name}</h2>
            {hasEffectText(card.effect) && <p className="whitespace-pre-line">{renderEffect(card.effect)}</p>}
            {hasEffectText(card.triggerEffect) && <p className="whitespace-pre-line">{renderEffect(card.triggerEffect)}</p>}
        </HoverCardContent>
    )
}
