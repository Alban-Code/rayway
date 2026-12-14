import { Loading } from "@/components/layouts/Loading"
import { Skeleton } from "@/components/ui/skeleton"
import { CARD_GRID } from "@/lib/cardGrid"
import { cn } from "@/lib/utils"

export function CardsSkeleton({ className }: { className?: string }) {
    return (
        <Loading className={cn(CARD_GRID, className)}>
            {Array.from({ length: 18 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[0.715/1]" />
            ))}
        </Loading>
    )
}