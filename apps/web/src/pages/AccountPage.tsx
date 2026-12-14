import { useTranslation } from "react-i18next"
import { useSession, signOut } from "@/lib/auth-client";
import { useNavigate } from "react-router";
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

    if (isPending) {
        return <div className="account-page" aria-busy="true"><div className="muted">{t("common.loading")}</div></div>
    }

    const user = session!.user

    return (
        <div className="account-page">
            <h1>{t("account.title")}</h1>

            <div className="panel">
                <div className="account-row">
                    <span className="k">{t("account.name")}</span>
                    <span className="v">{user.name}</span>
                </div>
                <div className="account-row">
                    <span className="k">{t("account.email")}</span>
                    <span className="v">{user.email}</span>
                </div>
                <div className="account-row">
                    <span className="k">{t("account.verified")}</span>
                    <span className="v">{user.emailVerified ? t("account.yes") : t("account.no")}</span>
                </div>
                <div className="account-row">
                    <span className="k">{t("account.memberSince")}</span>
                    <span className="v">
                        {new Date(user.createdAt).toLocaleDateString(i18n.language)}
                    </span>
                </div>
            </div>

            <div className="account-actions">
                <button
                    type="button"
                    className="btn secondary"
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                >
                    {isSigningOut ? t("account.signingOut") : t("nav.signOut")}
                </button>
            </div>
        </div>
    )
}