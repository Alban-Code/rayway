import { useTranslation } from "react-i18next"
import { CardDetailSkeleton } from "@/components/cards/detail/CardDetailSkeleton"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { useDeckDetail } from "@/lib/hooks/useDeckDetail"
import { idColorStyle } from "@/lib/idStyle"
import { useNavigate, useParams } from "react-router"
import { DeckCardDetail } from "./DeckCardDetail"

export function DeckCardSheet() {
    const { t } = useTranslation()
    const { id, variantCode } = useParams<{ id: string; variantCode: string }>()
    const navigate = useNavigate()

    // Same query key as the page → served from cache, no extra request.
    const { data, isPending } = useDeckDetail(id!)
    const card = data?.cards.find((c) => c.variant.variantCode === variantCode)

    return (
        <Sheet
            modal={false}
            open={true}
            onOpenChange={(open) => { if (!open) navigate(`/decks/${id}`) }}
        >
            <SheetContent
                side="right"
                showOverlay={false}
                onInteractOutside={(e) => e.preventDefault()}
                className="data-[side=right]:w-full data-[side=right]:sm:max-w-xl"
                style={card ? idColorStyle(card.colors) : undefined}
            >
                <div className="flex-1 overflow-y-auto pt-8 sm:pt-0">
                {isPending && <CardDetailSkeleton />}
                {!isPending && !card && (
                    <div className="p-6 text-destructive">{t("deck.cardNotFound")}</div>
                )}
                {card && (
                    <div key={variantCode} className="flex flex-col gap-5 p-6 animate-in fade-in-50 duration-200">
                        {card.variant.imageUrl && (
                            <img
                                src={card.variant.imageUrl}
                                alt={card.name}
                                className="w-full max-w-[360px] self-center"
                            />
                        )}
                        <DeckCardDetail card={card} />
                    </div>
                )}
                </div>
            </SheetContent>
        </Sheet>
    )
}
