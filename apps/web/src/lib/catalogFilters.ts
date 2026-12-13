import type { Category, Color } from "@/api/cards"

// Filtres fixés par la page qui affiche le catalogue : l'utilisateur ne peut que les restreindre.
export type ImposedFilters = {
    colors?: readonly Color[]
    categories?: readonly Category[]
}

type Selection = {
    colors: Color[]
    category: Category | undefined
}

export function applyImposedFilters(selection: Selection, imposed: ImposedFilters = {}) {
    const colors = selection.colors.filter((c) => imposed.colors?.includes(c) ?? true)
    const category = selection.category && (imposed.categories?.includes(selection.category) ?? true) ? selection.category : undefined
    return {
        selected: { colors, category },
        // Ce que le catalogue cherche : le choix, ou à défaut tout ce qui est imposé.
        searched: {
            colors: colors.length ? colors : [...(imposed.colors ?? [])],
            category: category ? [category] : imposed.categories && [...imposed.categories],
        },
    }
}
