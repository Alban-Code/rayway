import { useTranslation } from "react-i18next"
import { Link, Navigate, useSearchParams } from "react-router"
import { AuthShell } from "@/components/auth/AuthShell"
import { Loading } from "@/components/layouts/Loading"
import { Skeleton } from "@/components/ui/skeleton"
import { useSession } from "@/lib/auth-client"

// Où mène le lien de vérification, une fois passé par l'API, qui a connecté le compte ou ajouté ?error.
export function VerifyEmailPage() {
    const { t } = useTranslation()
    const failed = useSearchParams()[0].has("error")
    const { data: session, isPending } = useSession()

    if (failed) {
        return (
            <AuthShell>
                <h2 className="auth-title">{t("auth.linkInvalid")}</h2>
                {/* Se connecter avec un compte non vérifié envoie un nouveau lien. */}
                <p className="auth-sub">{t("auth.verifyAgain")}</p>
                <p className="auth-sub"><Link to="/sign-in">{t("auth.signIn")}</Link></p>
            </AuthShell>
        )
    }

    if (isPending) {
        return <AuthShell><Loading><Skeleton className="h-8 w-3/4" /></Loading></AuthShell>
    }

    if (session) return <Navigate to="/account" replace />

    return (
        <AuthShell>
            <h2 className="auth-title">{t("auth.emailVerified")}</h2>
            <p className="auth-sub"><Link to="/sign-in">{t("auth.signIn")}</Link></p>
        </AuthShell>
    )
}
