import { useState } from "react"
import { useTranslation } from "react-i18next"
import type { ParseKeys } from "i18next"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Link } from "react-router"
import { ArrowRight, Mail } from "lucide-react"
import { AuthShell } from "@/components/auth/AuthShell"
import { requestPasswordReset } from "@/lib/auth-client"
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/auth-schemas"
import { authErrorKey } from "@/lib/authErrors"

export function ForgotPasswordPage() {
    const { t } = useTranslation()
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) })
    const [sent, setSent] = useState(false)
    const [serverError, setServerError] = useState<ParseKeys | null>(null)

    async function onSubmit({ email }: ForgotPasswordInput) {
        setServerError(null)
        const { error } = await requestPasswordReset({ email, redirectTo: `${window.location.origin}/reset-password` })
        if (error) setServerError(authErrorKey(error, "errors.sendEmail"))
        else setSent(true)
    }

    return (
        <AuthShell>
            <h2 className="auth-title">{t("auth.forgotTitle")}</h2>
            {sent ? (
                <p className="auth-sub" role="status">{t("auth.resetSent")}</p>
            ) : (
                <form className="field-group" onSubmit={handleSubmit(onSubmit)} noValidate>
                    <div className="field">
                        <label className="lbl" htmlFor="forgot-email">{t("auth.email")}</label>
                        <div className={`input ${errors.email ? "has-error" : ""}`}>
                            <Mail size={14} />
                            <input id="forgot-email" type="email" autoComplete="email" placeholder={t("auth.emailPlaceholder")} {...register("email")} />
                        </div>
                        {errors.email && <div className="help err">{t(errors.email.message as ParseKeys)}</div>}
                    </div>

                    {serverError && <p className="auth-error" role="alert">{t(serverError)}</p>}

                    <button type="submit" className="submit-btn" disabled={isSubmitting}>
                        {t("auth.sendLink")} <ArrowRight size={14} />
                    </button>
                </form>
            )}
            <p className="auth-sub"><Link to="/sign-in">{t("auth.backToSignIn")}</Link></p>
        </AuthShell>
    )
}
