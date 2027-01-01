import { useTranslation } from "react-i18next"
import type { ParseKeys } from "i18next"
import { authErrorKey } from "@/lib/authErrors"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useNavigate } from "react-router"
import { signUp } from "@/lib/auth-client"
import { signUpSchema, type SignUpInput } from "@/lib/auth-schemas"
import { MAX_EMAIL, MAX_USER_NAME } from "@/lib/limits"
import { useState } from "react"
import { Mail, Lock, ArrowRight, User } from "lucide-react"

function pwScore(p: string): 0 | 1 | 2 | 3 | 4 {
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++
    if (/\d/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s as 0 | 1 | 2 | 3 | 4;
}

const LVL_LABEL = ["empty", "weak", "fair", "good", "strong"] as const;

export function SignUpForm() {
    const { t } = useTranslation()
    const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm<SignUpInput>({ resolver: zodResolver(signUpSchema) })

    const password = useWatch({ control, name: "password", defaultValue: "" })
    const score = pwScore(password)

    const navigate = useNavigate()
    const [serverError, setServerError] = useState<ParseKeys | null>(null)

    async function onSubmit(values: SignUpInput) {
        setServerError(null);

        const { error } = await signUp.email({ email: values.email, name: values.name, password: values.password })

        if (error) {
            setServerError(authErrorKey(error, "errors.signUp"));
            return;
        }

        // Aucune session avant le clic sur le lien reçu.
        navigate("/check-email", { state: { email: values.email } })
    }

    return (
        <form className="field-group" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="field">
                <label className="lbl" htmlFor="signup-name">{t("auth.name")}</label>
                <div className={`input ${errors.name ? "has-error" : ""}`}>
                    <User size={14} />
                    <input id="signup-name" type="text" maxLength={MAX_USER_NAME} autoComplete="name" placeholder={t("auth.namePlaceholder")} {...register("name")} />
                </div>
                {errors.name && <div className="help err">{t(errors.name.message as ParseKeys)}</div>}
            </div>

            <div className="field">
                <label className="lbl" htmlFor="signup-email">{t("auth.email")}</label>
                <div className={`input ${errors.email ? "has-error" : ""}`}>
                    <Mail size={14} />
                    <input id="signup-email" type="email" maxLength={MAX_EMAIL} autoComplete="email" placeholder={t("auth.emailPlaceholder")} {...register("email")} />
                </div>
                {errors.email && <div className="help err">{t(errors.email.message as ParseKeys)}</div>}
            </div>

            <div className="field">
                <label className="lbl" htmlFor="signup-password">{t("auth.password")}</label>
                <div className={`input ${errors.password ? "has-error" : ""}`}>
                    <Lock size={14} />
                    <input
                        id="signup-password"
                        type="password"
                        autoComplete="new-password"
                        {...register("password")}
                    />
                </div>

                <div className={`strength lvl${score}`}>
                    <div className="bars">
                        <div className="b" />
                        <div className="b" />
                        <div className="b" />
                        <div className="b" />
                    </div>
                    <div className="lbl-row">
                        <span className="l">{t("auth.strength")}</span>
                        <span className="r">{t(`auth.strengthLevels.${LVL_LABEL[score]}`)}</span>
                    </div>
                </div>

                {errors.password && <div className="help err">{t(errors.password.message as ParseKeys)}</div>}
            </div>

            {serverError && <p className="auth-error" role="alert">{t(serverError)}</p>}

            <button type="submit" className="submit-btn" disabled={isSubmitting}>
                {isSubmitting ? t("auth.creatingAccount") : <>{t("auth.createAccount")} <ArrowRight size={14} /></>}
            </button>
        </form>
    )
}