import { useTranslation } from "react-i18next"
import { loadErrorKey } from "@/lib/apiErrors"
import { Loading } from "@/components/layouts/Loading"
import { Skeleton } from "@/components/ui/skeleton"
import { useCardsFilter } from "@/lib/hooks/useCardsFilter"
import { useTypes } from "@/lib/hooks/useTypes"
import { ComboboxFilterGroup } from "./ComboboxFilterGroup"

export function TypeFilter({ popupContainer }: { popupContainer?: HTMLElement | null }) {
    const { t } = useTranslation()
    const { lang, types, setTypes } = useCardsFilter()
    const { data, error, isPending } = useTypes({ lang })

    if (isPending) return <Loading className="w-full"><Skeleton className="h-9" /></Loading>

    if (error) return <div>{t(loadErrorKey(error, "filters.typesError"))}</div>

    return (
        <ComboboxFilterGroup
            items={data}
            value={data.filter((t) => types.includes(t.code))}
            onValueChange={(selected) => setTypes(selected.map((t) => t.code))}
            itemToLabel={(t) => t.label}
            itemKey={(t) => t.code}
            placeholder={t("filters.searchTypes")}
            emptyMessage={t("filters.noTypes")}
            popupContainer={popupContainer} />
    )
}