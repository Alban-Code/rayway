import { Loading } from "@/components/layouts/Loading"
import { Skeleton } from "@/components/ui/skeleton"

// Les blocs du détail d'une carte, au catalogue comme dans un deck : illustration, titre, stats, puces, effet.
export function CardDetailSkeleton() {
    return (
        <Loading className="mx-auto max-w-2xl flex flex-col gap-6 p-6">
            <Skeleton className="mx-auto w-full max-w-[360px] aspect-[0.715/1] rounded-[var(--radius-game-card)]" />
            <div className="flex flex-col gap-3.5">
                <Skeleton className="h-7 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-16" />
                <div className="flex gap-1.5">
                    <Skeleton className="h-6 w-16 rounded-full" />
                    <Skeleton className="h-6 w-28 rounded-full" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                </div>
                <Skeleton className="h-28" />
            </div>
        </Loading>
    )
}
