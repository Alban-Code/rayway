import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button";
import { Link } from "react-router";

export function EmptyDecks() {
    const { t } = useTranslation()
    return (<div className="flex flex-col items-center justify-center gap-3 h-full text-center">
        <h2 className="text-xl font-semibold">{t("decks.emptyTitle")}</h2>
        <p className="text-muted-foreground">{t("decks.emptyText")}</p>
        <Button asChild><Link to="/decks/new">{t("decks.createFirst")}</Link></Button>
    </div>)
}