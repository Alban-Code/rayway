import { AuthHero } from "@/components/auth/AuthHero"
import { Loading } from "@/components/layouts/Loading"
import { Skeleton } from "@/components/ui/skeleton"
import { useSession } from "@/lib/auth-client"
import { Navigate, Outlet } from "react-router"

export function RedirectIfAuth() {
    const { data: session, isPending } = useSession()

    if (isPending) {
        // La page de connexion, son formulaire encore à venir.
        return (
            <Loading className="auth-stage">
                <div className="auth-box">
                    <AuthHero />
                    <div className="auth-form-side">
                        <div className="auth-card">
                            <Skeleton className="h-8 w-3/4" />
                            <Skeleton className="h-4 w-1/2" />
                            <Skeleton className="h-16" />
                            <Skeleton className="h-16" />
                            <Skeleton className="h-11" />
                        </div>
                    </div>
                </div>
            </Loading>
        )
    }

    if (session) {
        return <Navigate to="/account" replace />
    }

    return <Outlet />
}