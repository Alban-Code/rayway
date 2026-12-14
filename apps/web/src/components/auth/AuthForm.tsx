import { useTranslation } from "react-i18next"
import { SignInForm } from "./SignInForm"
import { SignUpForm } from "./SignUpForm"

export type AuthMode = "signin" | "signup";

export type AuthFormProps = {
    mode: AuthMode
    onToggleMode: () => void
}

export function AuthForm({ mode, onToggleMode }: AuthFormProps) {
    const { t } = useTranslation()
    const isSignIn = mode === "signin"
    return (
        <section className="auth-form-side" >
            <div className="auth-card">
                {isSignIn ? (
                    <>
                        <div className="auth-title">{t("auth.welcomeBack")}</div>
                        <div className="auth-sub">
                            {t("auth.noAccount")}{" "}
                            <a onClick={onToggleMode} style={{ cursor: "pointer" }}>{t("auth.createOne")}</a>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="auth-title">{t("auth.createYourAccount")}</div>
                        <div className="auth-sub">
                            {t("auth.alreadyHaveOne")}{" "}
                            <a onClick={onToggleMode} style={{ cursor: "pointer" }}>{t("auth.signIn")}</a>
                        </div>
                    </>
                )}

                {isSignIn ? <SignInForm /> : <SignUpForm />}
            </div>
        </section >
    )
}