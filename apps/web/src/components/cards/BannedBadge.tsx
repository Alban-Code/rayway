import { useTranslation } from "react-i18next"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export function BannedBadge({ className }: { className?: string }) {
    const { t } = useTranslation()
    // Fond plein : la variante « destructive », translucide, se perd sur une illustration.
    return <Badge className={cn("h-5 px-1.5 bg-destructive text-white", className)}>{t("cards.banned")}</Badge>
}
