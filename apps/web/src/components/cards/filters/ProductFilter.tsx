import { useTranslation } from "react-i18next"
import { productLabel } from "@/api/products"
import { loadErrorKey } from "@/lib/apiErrors"
import { Loading } from "@/components/layouts/Loading"
import { Skeleton } from "@/components/ui/skeleton"
import { useCardsFilter } from "@/lib/hooks/useCardsFilter"
import { useProducts } from "@/lib/hooks/useProducts"
import { ComboboxFilterGroup } from "./ComboboxFilterGroup"

export function ProductFilter({ popupContainer }: { popupContainer?: HTMLElement | null }) {
    const { t } = useTranslation()
    const { lang, products, setProducts } = useCardsFilter()
    const { data, error, isPending } = useProducts(lang)

    if (isPending) return <Loading className="w-full"><Skeleton className="h-9" /></Loading>

    if (error) return <div>{t(loadErrorKey(error, "filters.productsError"))}</div>

    return (
        <ComboboxFilterGroup
            items={data}
            value={data.filter((p) => products.includes(p.code))}
            onValueChange={(selected) => setProducts(selected.map((p) => p.code))}
            itemToLabel={productLabel}
            itemKey={(p) => p.code}
            placeholder={t("filters.searchProducts")}
            emptyMessage={t("filters.noProducts")}
            popupContainer={popupContainer} />
    )
}
