import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { COLORS, CATEGORIES, ATTRIBUTES, COSTS, COUNTERS, blockNumbers } from "@/api/cards"
import { useCardsFilter } from "@/lib/hooks/useCardsFilter"
import type { ImposedFilters } from "@/lib/catalogFilters"
import { useState } from "react"
import { CardSearch } from "@/components/cards/filters/CardSearch"
import { FilterSection } from "./FilterSection"
import { ToggleFilterGroups } from "./ToggleGroupFilter"
import { TypeFilter } from "./TypeFilter"
import { ProductFilter } from "./ProductFilter"
import { LegalityFilter } from "./LegalityFilter"

// Ordinateur et tablette : les filtres en colonne, à gauche de la grille.
export function CardFilters({ imposed }: { imposed?: ImposedFilters }) {
    const { t } = useTranslation()
    return (
        <aside className="hidden md:flex border-r border-border bg-[var(--color-chrome)] overflow-y-auto p-4 flex-col gap-5">
            <h2 className="text-lg">
                {t("filters.title")}
            </h2>
            <FilterFields imposed={imposed} />
        </aside>
    )
}

// Téléphone : les mêmes filtres dans un tiroir, ouvert par un bouton.
export function CardFiltersDrawer({ imposed, total }: { imposed?: ImposedFilters, total?: number }) {
    const { t } = useTranslation()
    const { activeCount } = useCardsFilter(imposed)
    // Le tiroir bloque les clics hors de lui : la liste des types doit s'ouvrir dedans.
    const [drawer, setDrawer] = useState<HTMLDivElement | null>(null)

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="secondary" className="md:hidden mr-auto">
                    {t("filters.title")}
                    {activeCount > 0 && <span className="code">{activeCount}</span>}
                </Button>
            </SheetTrigger>
            {/* Le panneau prend le focus lui-même : sur téléphone, viser la recherche ouvrirait le clavier. */}
            <SheetContent
                ref={setDrawer}
                side="left"
                className="data-[side=left]:w-[min(20rem,85vw)]"
                aria-describedby={undefined}
                onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).focus() }}
            >
                <SheetTitle className="px-4 pt-5 pb-3 text-lg">{t("filters.title")}</SheetTitle>
                <div className="flex-1 overflow-y-auto px-4 pb-4 flex flex-col gap-5">
                    <FilterFields imposed={imposed} popupContainer={drawer} />
                </div>
                <div className="border-t border-border p-4">
                    <SheetClose asChild>
                        <Button className="w-full">{total === undefined ? t("filters.showResults") : t("filters.showCount", { count: total })}</Button>
                    </SheetClose>
                </div>
            </SheetContent>
        </Sheet>
    )
}

function FilterFields({ imposed, popupContainer }: { imposed?: ImposedFilters, popupContainer?: HTMLElement | null }) {
    const { t } = useTranslation()
    const { colors, category, attribute, costs, counters, blocks, handleColorClick, setCategoryFilter, setAttributeFilter, setCost, setCounter, setBlock } = useCardsFilter(imposed)
    // Un filtre imposé à une seule valeur ne laisse rien à choisir.
    const colorOptions = imposed?.colors ?? COLORS
    const categoryOptions = imposed?.categories ?? CATEGORIES

    return (
        <>
            <FilterSection title={t("filters.search")}>
                <CardSearch />
            </FilterSection>

            {colorOptions.length > 1 && (
                <FilterSection title={t("filters.colors")}>
                    <ToggleFilterGroups options={colorOptions} isActive={(c) => colors.includes(c)} onToggle={(c) => handleColorClick(c)} renderItem={(c) => t(`game.colors.${c}`)} />
                </FilterSection>
            )}

            {categoryOptions.length > 1 && (
                <FilterSection title={t("filters.categories")}>
                    <ToggleFilterGroups options={categoryOptions} isActive={(cat) => cat === category} onToggle={(c, on) => setCategoryFilter(on ? c : undefined)} renderItem={(c) => t(`game.categories.${c}`)} />
                </FilterSection>
            )}

            <FilterSection title={t("filters.legality")}>
                <LegalityFilter />
            </FilterSection>

            <FilterSection title={t("filters.blocks")}>
                <ToggleFilterGroups options={blockNumbers()} isActive={(b) => blocks.includes(b)} onToggle={(b) => setBlock(b)} renderItem={(b) => t("filters.block", { value: b })} />
            </FilterSection>

            <FilterSection title={t("filters.products")}>
                <ProductFilter popupContainer={popupContainer} />
            </FilterSection>

            <FilterSection title={t("filters.types")}>
                <TypeFilter popupContainer={popupContainer} />
            </FilterSection>

            <FilterSection title={t("filters.attributes")}>
                <ToggleFilterGroups options={ATTRIBUTES} isActive={(attr) => attr === attribute} onToggle={(attr, on) => setAttributeFilter(on ? attr : undefined)} renderItem={(attr) => t(`game.attributes.${attr}`)} />
            </FilterSection>

            <FilterSection title={t("filters.costs")}>
                <ToggleFilterGroups options={COSTS} isActive={(c) => costs.includes(c)} onToggle={(c) => setCost(c)} />
            </FilterSection>

            <FilterSection title={t("filters.counters")}>
                <ToggleFilterGroups options={COUNTERS} isActive={(c) => counters.includes(c)} onToggle={(c) => setCounter(c)} />
            </FilterSection>
        </>
    )
}