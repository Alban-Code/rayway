import { DEFAULT_PAGE_SIZE, isAttribute, isCategory, isColor, isCost, isCounter, isLegality, isPageSize, type Attribute, type Category, type Color, type Cost, type Counter, type LangCode, type Legality, type PageSize } from "@/api/cards";
import { catalogLanguage } from "@/i18n/language";
import { useTranslation } from "react-i18next";
import { applyImposedFilters, type ImposedFilters } from "@/lib/catalogFilters";
import { useLocation, useSearchParams, type NavigateOptions } from "react-router";

export function useCardsFilter(imposed?: ImposedFilters) {
    const [searchParams, setRawSearchParams] = useSearchParams()
    const { state } = useLocation()
    // Changer un filtre ne doit pas effacer ce que la page garde dans l'historique. Une telle page
    // n'y occupe qu'une entrée : en revenant à une plus ancienne, on reprendrait un deck périmé.
    function setSearchParams(update: (prev: URLSearchParams) => URLSearchParams, options?: NavigateOptions) {
        setRawSearchParams(update, { ...options, state, replace: options?.replace || state !== null })
    }
    const categoryRaw = searchParams.get('category')
    const { selected: { colors, category }, searched } = applyImposedFilters({
        colors: searchParams.getAll('colors').filter(isColor),
        category: categoryRaw && isCategory(categoryRaw) ? categoryRaw : undefined,
    }, imposed)
    const attributeRaw = searchParams.get('attribute')
    const attribute = attributeRaw && isAttribute(attributeRaw) ? attributeRaw : undefined
    const pageRaw = searchParams.get('page')
    const page = pageRaw ? Math.max(1, Number(pageRaw)) : 1
    const q = searchParams.get('q') ?? ''
    const { i18n } = useTranslation()
    const lang = catalogLanguage(searchParams.get('lang'), i18n.language)
    const types = searchParams.getAll('types')
    const products = searchParams.getAll('products')
    const costs = searchParams.getAll('costs').map(Number).filter(isCost)
    const counters = searchParams.getAll('counters').map(Number).filter(isCounter)
    const blocks = searchParams.getAll('blocks').map(Number).filter((b) => Number.isInteger(b) && b > 0)
    const legalityRaw = searchParams.get('legality')
    const legality = legalityRaw && isLegality(legalityRaw) ? legalityRaw : undefined
    const sizeRaw = Number(searchParams.get('size'))
    const size = isPageSize(sizeRaw) ? sizeRaw : DEFAULT_PAGE_SIZE

    const activeCount = colors.length + (category ? 1 : 0) + (q.length > 0 ? 1 : 0) + (attribute ? 1 : 0) + types.length + products.length + costs.length + counters.length + blocks.length + (legality ? 1 : 0)

    function setCategoryFilter(value: Category | undefined) {
        setSearchParams((prev) => {
            prev.delete('page')
            if (!value) prev.delete('category')
            else prev.set('category', value)
            return prev
        })
    }

    function setLegalityFilter(value: Legality | undefined) {
        setSearchParams((prev) => {
            prev.delete('page')
            if (!value) prev.delete('legality')
            else prev.set('legality', value)
            return prev
        })
    }

    function setBlock(b: number) {
        const active = blocks.includes(b)
        setSearchParams((prev) => {
            prev.delete('page')
            prev.delete('blocks')
            const next = active ? blocks.filter(x => x !== b) : [...blocks, b]
            next.forEach(x => prev.append('blocks', String(x)))
            return prev
        })
    }

    function setAttributeFilter(value: Attribute | undefined) {
        setSearchParams((prev) => {
            prev.delete('page')
            if (!value) prev.delete('attribute')
            else prev.set('attribute', value)
            return prev
        })
    }

    function handleColorClick(color: Color) {
        const active = colors.includes(color)
        setSearchParams((prev) => {
            prev.delete('page')
            prev.delete('colors')
            const next = active ? colors.filter(x => x !== color) : [...colors, color]
            next.forEach(x => prev.append('colors', x))
            return prev
        })
    }

    function setPage(n: number | undefined) {
        setSearchParams((prev) => {
            if (!n) prev.delete('page')
            else prev.set('page', String(n))
            return prev
        })
    }

    function clearAll() {
        setSearchParams((prev) => {
            prev.delete('colors')
            prev.delete('category')
            prev.delete('page')
            prev.delete('q')
            prev.delete('attribute')
            prev.delete('types')
            prev.delete('products')
            prev.delete('costs')
            prev.delete('counters')
            prev.delete('blocks')
            prev.delete('legality')
            return prev
        })
    }

    function setSearch(value: string) {
        setSearchParams((prev) => {
            prev.delete('page')
            if (value.length > 0) prev.set('q', value)
            else prev.delete('q')
            return prev
        }, { replace: true })
    }

    function setLang(value: LangCode) {
        setSearchParams((prev) => {
            prev.delete('page')
            // Toujours écrit : un choix explicite ne suit plus la langue de l'interface.
            prev.set('lang', value)
            return prev
        })
    }

    function setTypes(types: string[]) {
        setSearchParams((prev) => {
            prev.delete('page')
            prev.delete('types')
            types.forEach((type: string) => prev.append('types', type))
            return prev
        })

    }

    function setProducts(products: string[]) {
        setSearchParams((prev) => {
            prev.delete('page')
            prev.delete('products')
            products.forEach((product) => prev.append('products', product))
            return prev
        })
    }

    function setCounter(c: Counter) {
        const active = counters.includes(c)
        setSearchParams((prev) => {
            prev.delete('page')
            prev.delete('counters')
            const next = active ? counters.filter(x => x !== c) : [...counters, c]
            next.forEach(x => prev.append('counters', String(x)))
            return prev
        })
    }

    function setCost(c: Cost) {
        const active = costs.includes(c)
        setSearchParams((prev) => {
            prev.delete('page')
            prev.delete('costs')
            const next = active ? costs.filter(x => x !== c) : [...costs, c]
            next.forEach(x => prev.append('costs', String(x)))
            return prev
        })
    }

    function setPageSize(value: PageSize) {
        setSearchParams((prev) => {
            prev.delete('page')
            if (value === DEFAULT_PAGE_SIZE) prev.delete('size')
            else (prev.set('size', String(value)))
            return prev
        })
    }

    return { searched, colors, category, attribute, activeCount, page, q, lang, types, products, counters, costs, blocks, legality, size, setBlock, setLegalityFilter, handleColorClick, setCategoryFilter, setAttributeFilter, clearAll, setPage, setSearch, setLang, setTypes, setProducts, setCost, setCounter, setPageSize }
}