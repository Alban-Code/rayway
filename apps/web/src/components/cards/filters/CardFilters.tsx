import { COLORS, CATEGORIES, ATTRIBUTES, COSTS, COUNTERS } from "@/api/cards"
import { useCardsFilter } from "@/lib/hooks/useCardsFilter"
import type { ImposedFilters } from "@/lib/catalogFilters"
import { CardSearch } from "@/components/cards/filters/CardSearch"
import { FilterSection } from "./FilterSection"
import { ToggleFilterGroups } from "./ToggleGroupFilter"
import { TypeFilter } from "./TypeFilter"

export function CardFilters({ imposed }: { imposed?: ImposedFilters }) {
    const { colors, category, attribute, costs, counters, handleColorClick, setCategoryFilter, setAttributeFilter, setCost, setCounter } = useCardsFilter(imposed)
    // Un filtre imposé à une seule valeur ne laisse rien à choisir.
    const colorOptions = imposed?.colors ?? COLORS
    const categoryOptions = imposed?.categories ?? CATEGORIES

    return (
        <aside className="border-r-2 border-foreground bg-card overflow-y-auto p-4 space-y-6">
            <h2 className="text-sm font-medium text-muted-foreground">
                Filters
            </h2>

            <FilterSection title="Search" >
                <CardSearch />
            </FilterSection>

            {colorOptions.length > 1 && (
                <FilterSection title="Colors">
                    <ToggleFilterGroups options={colorOptions} isActive={(c) => colors.includes(c)} onToggle={(c) => handleColorClick(c)} />
                </FilterSection>
            )}

            {categoryOptions.length > 1 && (
                <FilterSection title="Categories">
                    <ToggleFilterGroups options={categoryOptions} isActive={(cat) => cat === category} onToggle={(c, on) => setCategoryFilter(on ? c : undefined)} />
                </FilterSection>
            )}

            <FilterSection title="Attributes">
                <TypeFilter />
            </FilterSection>

            <FilterSection title="Attributes">
                <ToggleFilterGroups options={ATTRIBUTES} isActive={(attr) => attr === attribute} onToggle={(attr, on) => setAttributeFilter(on ? attr : undefined)} />
            </FilterSection>

            <FilterSection title="Costs">
                <ToggleFilterGroups options={COSTS} isActive={(c) => costs.includes(c)} onToggle={(c) => setCost(c)} />
            </FilterSection>

            <FilterSection title="counters">
                <ToggleFilterGroups options={COUNTERS} isActive={(c) => counters.includes(c)} onToggle={(c) => setCounter(c)} />
            </FilterSection>
        </aside >)
}