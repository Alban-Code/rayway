import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export function CardsSkeleton({ className }: { className?: string }) {
    return (
        <div className={cn("grid grid-cols-6 min-[2560px]:grid-cols-8 gap-6", className)}>
            {Array.from({ length: 18 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[0.715/1]" />
            ))}
        </div>
    )
}