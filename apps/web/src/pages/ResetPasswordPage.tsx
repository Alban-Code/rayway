import { useState } from "react"
import { useTranslation } from "react-i18next"
import type { ParseKeys } from "i18next"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Link, useSearchParams } from "react-router"
import { ArrowRight, Lock } from "lucide-react"
import { AuthShell } from "@/components/auth/AuthShell"
import { authClient, resetPassword } from "@/lib/auth-client"
import { resetPasswordSchema, type ResetPasswordInput } from "@/lib/auth-schemas"
import { authErrorKey } from "@/lib/authErrors"

// Où mène le lien de réinitialisation : ?token s'il vaut encore, ?error sinon.
export function ResetPasswordPage() {
    const { t } = useTranslation()
    const token = useSearchParams()[0].get("token")
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema) })
    const [done, setDone] = useState(false)
    const [serverError, setServerError] = useState<ParseKeys | null>(null)

    if (!token) {
        return (
            <AuthShell>
                <h2 className="auth-title">{t("auth.linkInvalid")}</h2>
                <p className="auth-sub"><Link to="/forgot-password">{t("auth.askNewLink")}</Link></p>
            </AuthShell>
        )
    }

    async function onSubmit({ password }: ResetPasswordInput) {
        setServerError(null)
        const { error } = await resetPassword({ newPassword: password, token: token! })
        if (error) {
            setServerError(authErrorKey(error, "errors.resetPassword"))
            return
        }
        // L'API a fermé toutes les sessions : celle que le navigateur croit ouverte est à relire.
        authClient.$store.notify("$sessionSignal")
        setDone(true)
    }

    if (done) {
        return (
            <AuthShell>
                <h2 className="auth-title">{t("auth.passwordChanged")}</h2>
                <p className="auth-sub"><Link to="/sign-in">{t("auth.signIn")}</Link></p>
            </AuthShell>
        )
    }

    return (
        <AuthShell>
            <h2 className="auth-title">{t("auth.resetTitle")}</h2>
            <form className="field-group" onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="field">
                    <label className="lbl" htmlFor="reset-password">{t("auth.newPassword")}</label>
                    <div className={`input ${errors.password ? "has-error" : ""}`}>
                        <Lock size={14} />
                        <input id="reset-password" type="password" autoComplete="new-password" {...register("password")} />
                    </div>
                    {errors.password && <div className="help err">{t(errors.password.message as ParseKeys)}</div>}
                </div>

                {serverError && (
                    <p className="auth-error" role="alert">
                        {t(serverError)} <Link to="/forgot-password">{t("auth.askNewLink")}</Link>
                    </p>
                )}

                <button type="submit" className="submit-btn" disabled={isSubmitting}>
                    {t("auth.changePassword")} <ArrowRight size={14} />
                </button>
            </form>
        </AuthShell>
    )
}
