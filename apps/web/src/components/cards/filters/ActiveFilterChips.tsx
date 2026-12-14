import { useTranslation } from "react-i18next"
import { Badge } from "@/components/ui/badge"
import { useCardsFilter } from "@/lib/hooks/useCardsFilter"
import type { CSSProperties } from "react"
import { useTypes } from "@/lib/hooks/useTypes"
import { Skeleton } from "@/components/ui/skeleton"
import { COLOR_VARS } from "@/lib/cardColors"
import type { ImposedFilters } from "@/lib/catalogFilters"

export function ActiveFilterChips({ imposed }: { imposed?: ImposedFilters }) {
    const { t } = useTranslation()
    const { q, setSearch, colors, category, attribute, types, lang, activeCount, costs, counters, handleColorClick, setCategoryFilter, setAttributeFilter, clearAll, setTypes, setCost, setCounter } = useCardsFilter(imposed)
    const { data: typeOptions } = useTypes({ lang })

    if (activeCount === 0) return null

    const labelByCode = new Map(typeOptions?.map((t) => [t.code, t.label]))

    return (
        <div className="flex flex-wrap items-center gap-1.5 px-4 md:px-7 py-3 border-b border-border bg-muted/40">
            <span className="text-sm font-medium text-muted-foreground mr-1">
                {t("filters.title")}
            </span>
            {q && (
                <Badge variant="secondary" className="max-w-full gap-1.5 pr-1">
                    <span className="truncate">“{q}”</span>
                    <button type="button" aria-label={t("filters.removeSearch")} onClick={() => setSearch('')} className="ml-1 hover:text-destructive">×</button>
                </Badge>
            )}
            {colors.map((c) => (
                <Badge key={c} variant="secondary" className="gap-1.5 pr-1" style={{ '--chip-color': COLOR_VARS[c] } as CSSProperties}>
                    <span className="size-2" style={{ background: 'var(--chip-color)' }} />
                    {t(`game.colors.${c}`)}
                    <button
                        type="button"
                        aria-label={t("common.remove", { label: t(`game.colors.${c}`) })}
                        onClick={() => handleColorClick(c)}
                        className="ml-1 hover:text-destructive"
                    >
                        ×
                    </button>
                </Badge>
            ))}
            {category && (
                <Badge variant="secondary" className="pr-1">
                    {t(`game.categories.${category}`)}
                    <button
                        type="button"
                        aria-label={t("common.remove", { label: t(`game.categories.${category}`) })}
                        onClick={() => setCategoryFilter(undefined)}
                        className="ml-1 hover:text-destructive"
                    >
                        ×
                    </button>
                </Badge>
            )}
            {attribute && (
                <Badge variant="secondary" className="pr-1">
                    {t(`game.attributes.${attribute}`)}
                    <button
                        type="button"
                        aria-label={t("common.remove", { label: t(`game.attributes.${attribute}`) })}
                        onClick={() => setAttributeFilter(undefined)}
                        className="ml-1 hover:text-destructive"
                    >
                        ×
                    </button>
                </Badge>
            )}

            {!typeOptions
                ? types.map((type) => <Skeleton key={type} className="h-6 w-20" />)
                : types.map((type) => (
                    <Badge key={type} variant="secondary" className="gap-1.5 pr-1">
                        {labelByCode.get(type) ?? type}
                        <button type="button" aria-label={t("common.remove", { label: labelByCode.get(type) ?? type })} onClick={() => setTypes(types.filter((t) => t !== type))} className="ml-1 hover:text-destructive">×</button>
                    </Badge>
                ))
            }

            {costs.map((c) => (
                <Badge key={c} variant="secondary" className="gap-1.5 pr-1">
                    {t("filters.cost", { value: c })}
                    <button
                        type="button"
                        aria-label={t("common.remove", { label: t("filters.cost", { value: c }) })}
                        onClick={() => setCost(c)}
                        className="ml-1 hover:text-destructive"
                    >
                        ×
                    </button>
                </Badge>
            ))
            }

            {counters.map((c) => (
                <Badge key={c} variant="secondary" className="gap-1.5 pr-1">
                    {t("filters.counter", { value: c })}
                    <button
                        type="button"
                        aria-label={t("common.remove", { label: t("filters.counter", { value: c }) })}
                        onClick={() => setCounter(c)}
                        className="ml-1 hover:text-destructive"
                    >
                        ×
                    </button>
                </Badge>
            ))
            }

            <div className="flex-1" />
            <button type="button" onClick={clearAll} className="text-sm text-foreground font-medium underline underline-offset-4 hover:text-[var(--color-accent)]">{t("filters.clearAll")}</button>
        </div>
    )
}