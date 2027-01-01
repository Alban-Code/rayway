import { useLocation, useNavigate } from "react-router";
import { AuthForm, type AuthMode } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export function AuthPage() {
    const location = useLocation();
    const navigate = useNavigate();

    const mode: AuthMode = location.pathname === "/sign-up" ? "signup" : "signin";

    function toggleMode() {
        navigate(mode === "signin" ? "/sign-up" : "/sign-in")
    }

    return (
        <AuthShell>
            <AuthForm mode={mode} onToggleMode={toggleMode} />
        </AuthShell>
    )
}
