import type { CardListItemDto } from "@/api/cards"

type CardDetailVariantsProps = {
    card: CardListItemDto
}

export function CardDetailVariants({ card }: CardDetailVariantsProps) {
    if (card.variants.length === 0) return null

    return (
        <section className="px-3.5 py-3 bg-card border border-border flex flex-col gap-2.5">
            <h3 className="text-sm text-muted-foreground font-medium">
                Variants ({card.variants.length})
            </h3>
            <ul className="grid grid-cols-4 gap-2">
                {card.variants.map(v => (
                    <li
                        key={v.variantCode}
                        className="group relative aspect-[0.715/1] overflow-hidden border-2 border-foreground bg-background"
                        title={[v.variantCode, v.variantType, v.isPromo && 'Promo', v.isStarter && 'Starter'].filter(Boolean).join(', ')}
                    >
                        {v.imageUrl ? (
                            <img
                                src={v.imageUrl}
                                alt={v.variantCode}
                                loading="lazy"
                                className="absolute inset-0 w-full h-full object-cover"
                            />
                        ) : (
                            <div className="absolute inset-0 bg-muted" />
                        )}
                        <div className="absolute inset-x-0 bottom-0 px-1 py-0.5 bg-foreground text-background text-xs font-medium text-center">
                            {v.variantType}
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    )
}