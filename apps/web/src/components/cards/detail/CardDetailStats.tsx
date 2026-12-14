import { useTranslation } from "react-i18next"
import type { CardListItemDto } from "@/api/cards"

// Structural prop: any card-like carrying these stats can reuse this block.
// `life` is optional — deck lines (Character/Event/Stage) don't carry it.
type CardDetailStatsProps = {
    card: Pick<CardListItemDto, "cost" | "power" | "counterAmount"> & { life?: number | null }
}

function Stat({ label, value }: { label: string; value: number }) {
    return (
        <div className="flex flex-col gap-0.5">
            <span className="text-sm text-muted-foreground font-medium">{label}</span>
            <span className="code text-xl leading-none">{value}</span>
        </div>
    );
}

export function CardDetailStats({ card }: CardDetailStatsProps) {
    const { t } = useTranslation()
    const stats = [
        card.cost !== null && <Stat key="cost" label={t("game.cost")} value={card.cost} />,
        card.power !== null && <Stat key="power" label={t("game.power")} value={card.power} />,
        card.counterAmount !== null && <Stat key="counter" label={t("game.counter")} value={card.counterAmount} />,
        card.life != null && <Stat key="life" label={t("game.life")} value={card.life} />,
    ].filter(Boolean)

    if (stats.length === 0) return null

    return (
        <div className="flex gap-6 px-3.5 py-3 bg-card border border-border">
            {stats}
        </div>
    )
}