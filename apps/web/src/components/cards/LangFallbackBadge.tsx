import { useTranslation } from "react-i18next"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type LangFallbackBadgeProps = {
    requested: string
    served: (string | undefined)[]
    className?: string
}

// Signale qu'on affiche de l'anglais (texte ou image) à la place de la langue demandée.
export function LangFallbackBadge({ requested, served, className }: LangFallbackBadgeProps) {
    const { t } = useTranslation()
    if (requested === "en" || !served.includes("en")) return null
    return <Badge className={cn("h-5 px-1.5", className)} title={t("cards.englishFallback")}>EN</Badge>
}
