import { Skeleton } from "@/components/ui/skeleton"

export function CardsSkeleton() {
    return (
        <div className="grid grid-cols-6 min-[2560px]:grid-cols-8 gap-6">
            {Array.from({ length: 18 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[0.715/1]" />
            ))}
        </div>
    )
}