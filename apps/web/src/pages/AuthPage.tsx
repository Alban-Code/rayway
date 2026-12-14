import { LanguageSelect } from "@/components/layouts/LanguageSelect"
import { useLocation, useNavigate } from "react-router";
import { AuthHero } from "@/components/auth/AuthHero";
import { AuthForm, type AuthMode } from "@/components/auth/AuthForm";

export function AuthPage() {
    const location = useLocation();
    const navigate = useNavigate();

    const mode: AuthMode = location.pathname === "/sign-up" ? "signup" : "signin";

    function toggleMode() {
        navigate(mode === "signin" ? "/sign-up" : "/sign-in")
    }

    return (
        <div className="auth-stage">
            {/* Pas de barre du haut ici : le choix de la langue se fait dans le même coin. */}
            <div className="absolute top-3 right-3 z-10"><LanguageSelect /></div>
            <div className="auth-box">
                <AuthHero />
                <AuthForm mode={mode} onToggleMode={toggleMode} />
            </div>
        </div>
    )
}
