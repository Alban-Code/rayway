import { useTranslation } from "react-i18next"
import { DeleteAccountButton } from "@/components/account/DeleteAccountButton";
import { Loading } from "@/components/layouts/Loading";
import { PageHeader } from "@/components/layouts/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession, signOut } from "@/lib/auth-client";
import { Link, useNavigate } from "react-router";
import { useState } from "react";

export function AccountPage() {
    const { t, i18n } = useTranslation()
    const { data: session, isPending } = useSession();
    const navigate = useNavigate()
    const [isSigningOut, setIsSigningOut] = useState(false)

    async function handleSignOut() {
        setIsSigningOut(true)

        await signOut()

        navigate("/sign-in")
    }

    function renderContent() {
        if (isPending) return (
            <Loading className="account-page">
                <Skeleton className="h-28 rounded-[var(--radius-card)]" />
                <Skeleton className="h-32 rounded-[var(--radius-card)]" />
            </Loading>
        )

        const user = session!.user

        return (
            <div className="account-page">
                <section className="account-identity">
                    <span className="account-identity__avatar" aria-hidden="true">{Array.from(user.name.trim())[0]?.toUpperCase()}</span>
                    <div className="min-w-0">
                        <h2 className="account-identity__name">{user.name}</h2>
                        <p className="account-identity__email">{user.email}</p>
                    </div>
                </section>

                <dl className="panel">
                    <div className="account-row">
                        <dt className="k">{t("account.verified")}</dt>
                        <dd className="v">{user.emailVerified ? t("account.yes") : t("account.no")}</dd>
                    </div>
                    <div className="account-row">
                        <dt className="k">{t("account.memberSince")}</dt>
                        <dd className="v">{new Date(user.createdAt).toLocaleDateString(i18n.language)}</dd>
                    </div>
                </dl>

                <div className="account-actions">
                    <DeleteAccountButton className="max-sm:w-full" />
                    <Button type="button" variant="destructive" size="lg" className="max-sm:w-full" onClick={handleSignOut} disabled={isSigningOut}>
                        {isSigningOut ? t("account.signingOut") : t("nav.signOut")}
                    </Button>
                </div>

                <p className="account-privacy"><Link to="/privacy">{t("privacy.title")}</Link></p>
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full">
            <PageHeader title={t("account.title")} />
            <div className="flex-1 overflow-auto">
                {renderContent()}
            </div>
        </div>
    )
}
