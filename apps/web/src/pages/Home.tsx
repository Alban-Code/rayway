import { Link } from "react-router"
import { useTranslation } from "react-i18next"
import { loadErrorKey } from "@/lib/apiErrors"
import { PageHeader } from "@/components/layouts/PageHeader"
import { Button } from "@/components/ui/button"
import { DeckGrid } from "@/components/decks/list/DeckGrid"
import { DecksSkeleton } from "@/components/decks/list/DecksSkeleton"
import { useDecks } from "@/lib/hooks/useDecks"
import { useSession } from "@/lib/auth-client"

const RECENT_DECKS = 4

const SHORTCUTS = [
    { to: "/cards", titleKey: "home.cardsTitle", textKey: "home.cardsText" },
    { to: "/decks", titleKey: "home.decksTitle", textKey: "home.decksText" },
    { to: "/account", titleKey: "home.profileTitle", textKey: "home.profileText" },
] as const

export function Home() {
    const { t } = useTranslation()
    const { data: session } = useSession()

    return (
        <div className="flex flex-col h-full">
            <PageHeader title={t("home.title")} />
            <div className="flex-1 overflow-auto p-4 md:p-6 flex flex-col gap-8">
                <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {SHORTCUTS.filter((s) => session || s.to === "/cards").map((s) => (
                        <Link key={s.to} to={s.to} className="rounded-2xl border border-border bg-card p-5 flex flex-col gap-1 hover:bg-accent transition-colors">
                            <h2 className="text-lg font-semibold">{t(s.titleKey)}</h2>
                            <p className="text-muted-foreground text-sm">{t(s.textKey)}</p>
                        </Link>
                    ))}
                </section>
                {session ? <RecentDecks /> : <SignedOutCta />}
            </div>
        </div>
    )
}

function RecentDecks() {
    const { t } = useTranslation()
    const { data, isError, isPending, error } = useDecks({ limit: RECENT_DECKS })

    function renderContent() {
        if (isPending) return <DecksSkeleton />
        if (isError) return <p className="text-destructive">{t(loadErrorKey(error, "decks.loadError"))}</p>
        if (data.items.length === 0) {
            return (
                <div className="flex flex-col items-start gap-3">
                    <p className="text-muted-foreground">{t("decks.emptyText")}</p>
                    <Button asChild><Link to="/decks/new">{t("decks.createFirst")}</Link></Button>
                </div>
            )
        }
        return <DeckGrid decks={data} />
    }

    return (
        <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-semibold">{t("home.recentDecks")}</h2>
                <div className="flex items-center gap-2">
                    <Button variant="ghost" asChild><Link to="/decks">{t("home.seeAll")}</Link></Button>
                    <Button asChild><Link to="/decks/new">{t("decks.new")}</Link></Button>
                </div>
            </div>
            {renderContent()}
        </section>
    )
}

function SignedOutCta() {
    const { t } = useTranslation()
    return (
        <section className="flex flex-col items-start gap-3">
            <p className="text-muted-foreground">{t("auth.tagline")}</p>
            <Button asChild><Link to="/sign-in">{t("nav.signIn")}</Link></Button>
        </section>
    )
}
