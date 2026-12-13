import type { Color } from "@/api/cards"
import { COLOR_VARS } from "@/lib/cardColors"
import type { CSSProperties } from "react"

// La classe et les variables CSS d'une pile d'exemplaires (.deck-card-tile).
export function pileTile(colors: Color[], imageUrl: string | null) {
    return {
        className: imageUrl ? "deck-card-tile has-image" : "deck-card-tile",
        style: {
            '--tile-color': colors[0] ? COLOR_VARS[colors[0]] : 'var(--color-muted)',
            ...(imageUrl ? { '--tile-image': `url(${imageUrl})` } : {}),
        } as CSSProperties,
    }
}
