import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router"
import { fetchCardNames, type CardListParams } from "@/api/cards"
import { useCards } from "@/lib/hooks/useCards"
import { useTypes } from "@/lib/hooks/useTypes"
import { extractBracketLabels, renderEffect } from "@/lib/renderEffects"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"

const MAX_THUMBS = 12

function MentionCards({ params, lang, seeAll }: { params: CardListParams; lang: string; seeAll: string }) {
    const { data } = useCards({ ...params, lang, limit: MAX_THUMBS })
    if (!data) return <p className="text-xs text-muted-foreground">…</p>

    return (
        <div className="flex flex-col gap-2">
            <div className="grid grid-cols-4 gap-2">
                {data.items.map((c) => {
                    const img = c.variants.find((v) => v.variantType === "Regular")?.imageUrl ?? c.variants[0]?.imageUrl
                    return (
                        <Link key={c.code} to={`/cards/${c.code}`} title={c.name}>
                            {img ? <img src={img} alt={c.name} loading="lazy" className="w-full" /> : <span className="text-xs">{c.name}</span>}
                        </Link>
                    )
                })}
            </div>
            {data.total > MAX_THUMBS && (
                <Link to={seeAll} className="text-xs underline">+{data.total - MAX_THUMBS} autres</Link>
            )}
        </div>
    )
}

export function EffectText({ text, lang }: { text: string; lang: string }) {
    const labels = extractBracketLabels(text)
    const { data: types } = useTypes({ lang })
    // Un seul appel pour tous les [..] de l'effet ; ceux qui ne sont pas des noms de carte restent des mots-clés inertes.
    const { data: known } = useQuery({
        queryKey: ["card-names", lang, labels],
        queryFn: () => fetchCardNames(labels, lang),
        enabled: labels.length > 0,
        staleTime: Infinity,
    })

    return renderEffect(text, (kind, label, node) => {
        let params: CardListParams | undefined
        let seeAll = ""
        if (kind === "type") {
            const code = types?.find((t) => t.label === label)?.code
            if (code) { params = { types: [code] }; seeAll = `/cards?types=${encodeURIComponent(code)}&lang=${lang}` }
        } else if (known?.includes(label)) {
            params = { names: [label] }; seeAll = `/cards?q=${encodeURIComponent(label)}&lang=${lang}`
        }
        if (!params) return node

        return (
            <HoverCard openDelay={200} closeDelay={100}>
                <HoverCardTrigger asChild><span tabIndex={0} className="cursor-help">{node}</span></HoverCardTrigger>
                <HoverCardContent side="bottom" align="start" className="w-[340px] p-3">
                    <MentionCards params={params} lang={lang} seeAll={seeAll} />
                </HoverCardContent>
            </HoverCard>
        )
    })
}
