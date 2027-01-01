import { useTranslation } from "react-i18next"
import { loadErrorKey } from "@/lib/apiErrors"
import { ActiveFilterChips } from "@/components/cards/filters/ActiveFilterChips";
import { CardFilters, CardFiltersDrawer } from "@/components/cards/filters/CardFilters";
import { PageHeader } from "@/components/layouts/PageHeader";
import { CardGrid } from "@/components/cards/list/CardGrid";
import { CardsSkeleton } from "@/components/cards/list/CardsSkeleton";
import type { ThumbState } from "@/components/cards/list/CardThumb";
import { useCards } from "@/lib/hooks/useCards";
import { useCardsFilter } from "@/lib/hooks/useCardsFilter";
import { cn } from "@/lib/utils";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationEllipsis, PaginationPrevious } from "@/components/ui/pagination";
import { useEffect, useRef } from "react";
import type { ImposedFilters } from "@/lib/catalogFilters";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { isLang, LANGUAGES, PAGE_SIZES, type CardListItemDto, type PageSize } from "@/api/cards";

function getPageRange(current: number, total: number): (number | 'ellipsis')[] {
    // Cas A : peu de pages, on affiche tout
    if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1)
    }

    // Cas B : on est près du début
    if (current <= 4) {
        return [1, 2, 3, 4, 5, 'ellipsis', total]
    }

    // Cas C : on est près de la fin
    if (current >= total - 3) {
        return [1, 'ellipsis', total - 4, total - 3, total - 2, total - 1, total]
    }

    // Cas D : au milieu
    return [1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', total]
}

type CardCatalogProps = {
    title: string
    imposed?: ImposedFilters
    // La page choisit la langue ailleurs.
    hideLanguage?: boolean
    // Sans action fournie, un clic sur une carte ouvre son détail.
    onCardClick?: (card: CardListItemDto) => void
    thumbState?: (card: CardListItemDto) => ThumbState
    className?: string
    gridClassName?: string
    readingPreview?: boolean
}

export function CardCatalog({ title, imposed, hideLanguage, onCardClick, thumbState, className, gridClassName, readingPreview }: CardCatalogProps) {
    const { t } = useTranslation()
    const filters = useCardsFilter(imposed)
    const { data, isPending, isError, error } = useCards({ limit: filters.size, colors: filters.searched.colors, category: filters.searched.category, page: filters.page, q: filters.q, lang: filters.lang, attribute: filters.attribute, types: filters.types, products: filters.products, costs: filters.costs, counters: filters.counters, blocks: filters.blocks, legality: filters.legality })
    const totalPages = data ? Math.ceil(data.total / data.limit) : 0
    const isFirstPage = filters.page === 1
    const isLastPage = filters.page === totalPages
    const pageRange = totalPages > 1 ? getPageRange(filters.page, totalPages) : []
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" })
    }, [filters.page])

    return (
        <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[260px_minmax(0,1fr)] h-full overflow-hidden">
            <CardFilters imposed={imposed} />
            <main
                className={cn("flex flex-col overflow-hidden", className)}
            >
                <PageHeader
                    title={<>
                        {title}
                        {data && (<span className="font-body text-sm text-muted-foreground ml-3 font-medium tracking-normal whitespace-nowrap"><span className="code">{data.total}</span> {t("cards.results", { count: data.total })}</span>)}
                    </>}
                    // Sur téléphone, les actions prennent une ligne : les filtres à gauche, les menus à droite.
                    actionsClassName="max-md:w-full max-md:justify-end"
                    actions={<>
                        <CardFiltersDrawer imposed={imposed} total={data?.total} />
                        {!hideLanguage && (
                            <Select value={filters.lang} onValueChange={(v) => { if (isLang(v)) filters.setLang(v) }}>
                                <SelectTrigger aria-label={t("cards.cardLanguage")}>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectLabel>{t("cards.languages")}</SelectLabel>
                                        {LANGUAGES.map(({ code, label }) => (<SelectItem key={code} value={code}>{label}</SelectItem>))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        )}
                        <Select value={String(filters.size)} onValueChange={(v) => filters.setPageSize(Number(v) as PageSize)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel>{t("cards.perPage")}</SelectLabel>
                                    {PAGE_SIZES.map((n) => (<SelectItem key={n} value={String(n)}>{n}</SelectItem>))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </>}
                />
                <ActiveFilterChips imposed={imposed} />

                <div ref={scrollRef} className="flex-1 overflow-auto p-4 md:p-6">
                    {isPending ? (
                        <CardsSkeleton className={gridClassName} />
                    ) : isError ? (
                        <p className="text-destructive text-center p-10">{t(loadErrorKey(error, "cards.loadError"))}</p>
                    ) : (
                        <CardGrid cards={data} requestedLang={filters.lang} onCardClick={onCardClick} thumbState={thumbState} className={gridClassName} readingPreview={readingPreview} />
                    )}
                </div>
                {totalPages > 1 && (
                    <Pagination className="border-t border-border py-3">
                        <PaginationContent>
                            <PaginationItem><PaginationPrevious
                                href="#"
                                aria-disabled={isFirstPage}
                                tabIndex={isFirstPage ? -1 : 0}
                                className={cn(isFirstPage && "pointer-events-none opacity-50")}
                                onClick={(e) => {
                                    e.preventDefault()
                                    if (!isFirstPage) filters.setPage(filters.page - 1)
                                }} />
                            </PaginationItem>

                            {pageRange.map((p, i) =>
                                p === 'ellipsis' ? (
                                    <PaginationItem key={`ellipsis-${i}`}>
                                        <PaginationEllipsis />
                                    </PaginationItem>
                                ) : (
                                    <PaginationItem key={p}>
                                        <PaginationLink
                                            href="#"
                                            isActive={p === filters.page}
                                            onClick={(e) => {
                                                e.preventDefault()
                                                filters.setPage(p)
                                            }}
                                        >
                                            {p}
                                        </PaginationLink>
                                    </PaginationItem>
                                )
                            )}


                            <PaginationItem>
                                <PaginationNext
                                    href="#"
                                    aria-disabled={isLastPage}
                                    tabIndex={isLastPage ? -1 : 0}
                                    className={cn(isLastPage && "pointer-events-none opacity-50")}
                                    onClick={(e) => {
                                        e.preventDefault()
                                        if (!isLastPage) filters.setPage(filters.page + 1)
                                    }}
                                />
                            </PaginationItem>

                        </PaginationContent>
                    </Pagination>
                )
                }
            </main>
        </div >
    )
}
