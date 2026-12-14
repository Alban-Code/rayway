import { useTranslation } from "react-i18next"

export function CardDetailSkeleton() {
    const { t } = useTranslation()
    return (
        <div>{t("common.loading")}</div>
    )
}
