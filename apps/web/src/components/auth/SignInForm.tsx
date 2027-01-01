import { useTranslation } from "react-i18next"
import type { ParseKeys } from "i18next"
import { authErrorKey } from "@/lib/authErrors"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Link, useNavigate } from "react-router"
import { Mail, Lock, ArrowRight } from "lucide-react"
import { useState } from "react"
import { signIn } from "@/lib/auth-client"
import { signInSchema, type SignInInput } from "@/lib/auth-schemas"

export function SignInForm() {
    const { t } = useTranslation()

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignInInput>({ resolver: zodResolver(signInSchema) })

    const navigate = useNavigate();
    const [serverError, setServerError] = useState<ParseKeys | null>(null);

    async function onSubmit(values: SignInInput) {
        setServerError(null);

        const { error } = await signIn.email({ email: values.email, password: values.password });

        // L'API vient de renvoyer le lien de vérification.
        if (error?.code === "EMAIL_NOT_VERIFIED") {
            navigate("/check-email", { state: { email: values.email } })
            return
        }

        if (error) {
            setServerError(authErrorKey(error, "errors.signIn"));
            return
        }

        navigate("/account")
    }

    return (
        <form className="field-group" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="field">
                <label className="lbl" htmlFor="signin-email">{t("auth.email")}</label>
                <div className={`input ${errors.email ? "has-error" : ""}`}>
                    <Mail size={14} />
                    <input id="signin-email" type="email" autoComplete="email" placeholder={t("auth.emailPlaceholder")} {...register("email")} />
                </div>
                {errors.email && <div className="help err">{t(errors.email.message as ParseKeys)}</div>}
            </div>

            <div className="field">
                <label className="lbl" htmlFor="signin-password">{t("auth.password")}</label>
                <div className={`input ${errors.password ? "has-error" : ""}`}>
                    <Lock size={14} />
                    <input
                        id="signin-password"
                        type="password"
                        autoComplete="current-password"
                        {...register("password")}
                    />
                </div>
                {errors.password && <div className="help err">{t(errors.password.message as ParseKeys)}</div>}
            </div>

            <p className="auth-sub"><Link to="/forgot-password">{t("auth.forgotPassword")}</Link></p>

            {serverError && <p className="auth-error" role="alert">{t(serverError)}</p>}

            <button type="submit" className="submit-btn" disabled={isSubmitting}>
                {isSubmitting ? t("auth.signingIn") : <>{t("auth.signIn")} <ArrowRight size={14} /></>}
            </button>
        </form>
    )
}