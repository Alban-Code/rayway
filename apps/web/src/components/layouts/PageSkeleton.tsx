import { Loading } from "@/components/layouts/Loading"
import { Skeleton } from "@/components/ui/skeleton"

// Une page dont on ne sait encore rien : son en-tête et son contenu.
export function PageSkeleton() {
    return (
        <Loading className="flex flex-col h-full">
            <div className="shrink-0 px-4 md:px-7 pt-5 pb-3 border-b border-border">
                <Skeleton className="h-9 w-48" />
            </div>
            <div className="p-4 md:p-6">
                <Skeleton className="h-96" />
            </div>
        </Loading>
    )
}
