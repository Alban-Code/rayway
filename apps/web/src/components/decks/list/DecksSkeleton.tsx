import { Loading } from "@/components/layouts/Loading";
import { Skeleton } from "@/components/ui/skeleton";

export function DecksSkeleton() {
    return (
        <Loading className="grid grid-cols-1 min-[30rem]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[16/10]" />
            ))}
        </Loading>
    )
}