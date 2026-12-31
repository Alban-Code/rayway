import { withRequestedLanguage } from "@/i18n/language"
import { useTranslation } from "react-i18next"
import { loadErrorKey } from "@/lib/apiErrors"
import { Loading } from "@/components/layouts/Loading"
import { Skeleton } from "@/components/ui/skeleton"
import type { TFunction } from "i18next"
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link, useLocation } from "react-router"
import { fetchCardNames, type CardListParams } from "@/api/cards"
import { useCards } from "@/lib/hooks/useCards"
import { useTypes } from "@/lib/hooks/useTypes"
import { mentionFilters, type MentionFilters } from "@/lib/mentionFilters"
import { extractBracketLabels, renderEffect } from "@/lib/renderEffects"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"

const MAX_THUMBS = 12

function costLabel(costs: number[], t: TFunction) {
    const [lo, hi] = [costs[0], costs[costs.length - 1]]
    if (lo === hi) return t("mention.cost", { value: lo })
    if (lo === 0) return t("mention.costAtMost", { value: hi })
    return hi === 10 ? t("mention.costAtLeast", { value: lo }) : t("mention.costRange", { min: lo, max: hi })
}

// Les filtres déduits de la phrase sont des puces : un clic en désactive une si la déduction est fausse.
function MentionCards({ params, filters, lang }: { params: CardListParams; filters: MentionFilters; lang: string }) {
    const { t } = useTranslation()
    const [off, setOff] = useState<string[]>([])
    const chips = [
        filters.category && { key: "category", label: t(`game.categories.${filters.category}`) },
        filters.costs && { key: "costs", label: costLabel(filters.costs, t) },
        filters.excludeNames && { key: "exclude", label: `≠ ${filters.excludeNames[0]}` },
    ].filter(Boolean) as { key: string; label: string }[]
    const on = (k: string) => !off.includes(k)

    const query: CardListParams = {
        ...params,
        category: on("category") && filters.category ? [filters.category] : undefined,
        costs: on("costs") ? filters.costs : undefined,
        excludeNames: on("exclude") ? filters.excludeNames : undefined,
    }
    const { data, isError, error } = useCards({ ...query, lang, limit: MAX_THUMBS })

    // Ouvrir une vignette garde les filtres de la page et la langue du visiteur.
    const { i18n } = useTranslation()
    const thumbSearch = withRequestedLanguage(useLocation().search, lang, i18n.language)

    const qs = new URLSearchParams({ lang })
    query.types?.forEach((t) => qs.append("types", t))
    // La recherche porte sur les noms affichés : on reprend celui d'une carte trouvée dans la langue demandée.
    if (query.names) qs.set("q", data?.items.find((c) => c.language === lang)?.name ?? query.names[0])
    query.category?.forEach((c) => qs.append("category", c))
    query.costs?.forEach((c) => qs.append("costs", String(c)))
    const seeAll = `/cards?${qs}`

    return (
        <div className="flex flex-col gap-2">
            {chips.length > 0 && (
                <div className="flex flex-wrap gap-1">
                    {chips.map((c) => (
                        <button key={c.key} type="button" aria-pressed={on(c.key)}
                            onClick={() => setOff(on(c.key) ? [...off, c.key] : off.filter((k) => k !== c.key))}
                            className={`text-xs px-1.5 border border-border ${on(c.key) ? "bg-card" : "line-through opacity-50"}`}>
                            {c.label}
                        </button>
                    ))}
                </div>
            )}
            {!data && (isError
                ? <p className="text-xs text-muted-foreground">{t(loadErrorKey(error, "cards.loadError"))}</p>
                : <Loading className="grid grid-cols-4 gap-2">
                    {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="aspect-[0.715/1]" />)}
                </Loading>
            )}
            {data && (<>
            <div className="grid grid-cols-4 gap-2">
                {data.items.map((c) => {
                    const img = c.variants.find((v) => v.variantType === "Regular")?.imageUrl ?? c.variants[0]?.imageUrl
                    return (
                        <Link key={c.code} to={{ pathname: `/cards/${c.code}`, search: thumbSearch }} title={c.name}>
                            {img ? <img src={img} alt={c.name} loading="lazy" className="w-full" /> : <span className="text-xs">{c.name}</span>}
                        </Link>
                    )
                })}
            </div>
            {data.total === 0 && <p className="text-xs text-muted-foreground">{t("cards.none")}</p>}
            {data.total > MAX_THUMBS && (
                <Link to={seeAll} className="text-xs underline">{t("cards.more", { count: data.total - MAX_THUMBS })}</Link>
            )}
            </>)}
        </div>
    )
}

// `lang` est la langue du texte (libellés des types et des noms cités) ; les cartes proposées suivent `requestedLang`.
export function EffectText({ text, lang, requestedLang }: { text: string; lang: string; requestedLang: string }) {
    const labels = extractBracketLabels(text)
    const { data: types } = useTypes({ lang })
    // Un seul appel pour tous les [..] de l'effet ; ceux qui ne sont pas des noms de carte restent des mots-clés inertes.
    const { data: known } = useQuery({
        queryKey: ["card-names", lang, labels],
        queryFn: () => fetchCardNames(labels, lang),
        enabled: labels.length > 0,
        staleTime: Infinity,
    })

    return renderEffect(text, (kind, label, node, { before, after }) => {
        let params: CardListParams | undefined
        let filters: MentionFilters = {}
        if (kind === "type") {
            const code = types?.find((t) => t.label === label)?.code
            if (code) { params = { types: [code] }; filters = mentionFilters(before, after) }
        } else if (known?.includes(label)) {
            params = { names: [label] }
        }
        if (!params) return node

        return (
            <HoverCard openDelay={200} closeDelay={100}>
                <HoverCardTrigger asChild><span tabIndex={0} className="cursor-help">{node}</span></HoverCardTrigger>
                <HoverCardContent side="bottom" align="start" className="w-[340px] p-3">
                    <MentionCards params={params} filters={filters} lang={requestedLang} />
                </HoverCardContent>
            </HoverCard>
        )
    })
}
