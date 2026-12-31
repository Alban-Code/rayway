import { useTranslation } from "react-i18next"
import { loadErrorKey } from "@/lib/apiErrors"
import { PageHeader } from "@/components/layouts/PageHeader"
import { Button } from "@/components/ui/button"
import { DeckGrid } from "@/components/decks/list/DeckGrid"
import { DecksSkeleton } from "@/components/decks/list/DecksSkeleton"
import { EmptyDecks } from "@/components/decks/list/EmptyDecks"
import { useDecks } from "@/lib/hooks/useDecks"
import { Link } from "react-router"

export function DecksPage() {
    const { t } = useTranslation()
    const { data, isError, isPending, error } = useDecks({})

    // Sans aucun deck, la page vide porte le seul bouton de création.
    const hasNewButton = !isPending && data?.items.length !== 0

    function renderContent() {
        if (isPending) return <DecksSkeleton />
        if (isError) return <p className="text-destructive text-center p-10">{t(loadErrorKey(error, "decks.loadError"))}</p>
        if (data.items.length === 0) return <EmptyDecks />
        return <DeckGrid decks={data} />
    }
    return (
        <div className="flex flex-col h-full">
            <PageHeader
                title={t("decks.title")}
                actions={hasNewButton && <Button asChild><Link to="/decks/new">{t("decks.new")}</Link></Button>}
            />
            <div className="flex-1 overflow-auto p-4 md:p-6">
                {renderContent()}
            </div>
        </div>
    )
}