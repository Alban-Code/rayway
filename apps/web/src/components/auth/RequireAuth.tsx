import { useTranslation } from "react-i18next"
import { useSession } from "@/lib/auth-client";
import { Navigate, Outlet } from "react-router";

export function RequireAuth() {
    const { t } = useTranslation()
    const { data: session, isPending } = useSession()

    if (isPending) {
        return <div>{t("common.loading")}</div>
    }

    if (!session) {
        return <Navigate to="/sign-in" replace />
    }

    return <Outlet />
}