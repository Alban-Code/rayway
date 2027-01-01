import { useTranslation } from "react-i18next"
import { useCardsFilter } from "@/lib/hooks/useCardsFilter";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { MAX_SEARCH } from "@/lib/limits";

export function CardSearch() {
    const { t } = useTranslation()
    const { q, setSearch } = useCardsFilter()
    const [text, setText] = useState(q)
    const [prevQ, setPrevQ] = useState(q)

    if (q !== prevQ) {
        setPrevQ(q)
        setText(q)
    }

    const debounced = useDebounce(text, 300)
    // Sans changement, ne rien écrire : écrire la recherche ramène à la première page.
    function search(value: string) {
        if (value !== q) setSearch(value)
    }

    // Seule la saisie déclenche : réagir à q réécrirait une recherche que "Clear all" vient d'effacer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { search(debounced) }, [debounced])

    return (
        <Input aria-label={t("filters.search")} maxLength={MAX_SEARCH} value={text} onChange={(e) => setText(e.target.value)} onBlur={() => search(text)} />
    )
}