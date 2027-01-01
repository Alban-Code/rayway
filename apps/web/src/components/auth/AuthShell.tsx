import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"
import { AuthHero } from "@/components/auth/AuthHero"
import { LanguageSelect } from "@/components/layouts/LanguageSelect"

// La page de l'authentification : l'illustration d'un côté, le contenu de l'étape de l'autre.
export function AuthShell({ children }: { children: ReactNode }) {
    const { t } = useTranslation()

    return (
        <div className="auth-stage">
            {/* Pas de barre du haut ici : le choix de la langue se fait dans le même coin. */}
            <div className="absolute top-3 right-3 z-10"><LanguageSelect /></div>
            <div className="auth-box">
                <AuthHero />
                <section className="auth-form-side">
                    <div className="auth-card">
                        {children}
                        <p className="auth-sub"><Link to="/privacy">{t("privacy.title")}</Link></p>
                    </div>
                </section>
            </div>
        </div>
    )
}
