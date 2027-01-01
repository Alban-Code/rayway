import { useState } from "react"
import { useTranslation } from "react-i18next"
import type { ParseKeys } from "i18next"
import { Link, Navigate, useLocation } from "react-router"
import { ArrowRight } from "lucide-react"
import { AuthShell } from "@/components/auth/AuthShell"
import { sendVerificationEmail } from "@/lib/auth-client"
import { authErrorKey } from "@/lib/authErrors"

// Après l'inscription, ou à la connexion d'un compte non vérifié : l'adresse vient de l'écran précédent.
export function CheckEmailPage() {
    const { t } = useTranslation()
    const email = (useLocation().state as { email?: string } | null)?.email
    const [sending, setSending] = useState(false)
    const [sent, setSent] = useState(false)
    const [serverError, setServerError] = useState<ParseKeys | null>(null)

    if (!email) return <Navigate to="/sign-in" replace />

    async function resend(address: string) {
        setSending(true)
        setSent(false)
        setServerError(null)
        const { error } = await sendVerificationEmail({ email: address })
        setSending(false)
        if (error) setServerError(authErrorKey(error, "errors.sendEmail"))
        else setSent(true)
    }

    return (
        <AuthShell>
            <h2 className="auth-title">{t("auth.checkEmail")}</h2>
            <p className="auth-sub">{t("auth.checkEmailText", { email })}</p>

            {sent && <p className="auth-sub" role="status">{t("auth.emailSent")}</p>}
            {serverError && <p className="auth-error" role="alert">{t(serverError)}</p>}

            <button type="button" className="submit-btn" disabled={sending} onClick={() => resend(email)}>
                {t("auth.resendEmail")} <ArrowRight size={14} />
            </button>
            <p className="auth-sub"><Link to="/sign-in">{t("auth.backToSignIn")}</Link></p>
        </AuthShell>
    )
}
