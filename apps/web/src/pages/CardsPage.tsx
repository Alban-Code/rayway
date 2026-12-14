import { CardCatalog } from "@/components/cards/CardCatalog";
import { cn } from "@/lib/utils";
import { Outlet, useMatch } from "react-router";

export function CardsPage() {
    const isDetailOpen = !!useMatch('/cards/:code')

    return (
        <>
            <CardCatalog
                title="Cards"
                readingPreview
                className={cn("transition-[padding] duration-300 ease-out", isDetailOpen && "sm:pr-[min(100vw,42rem)]")}
            />
            <Outlet />
        </>
    )
}
