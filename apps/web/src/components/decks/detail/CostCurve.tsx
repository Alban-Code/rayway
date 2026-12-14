import { useTranslation } from "react-i18next"
import { costHistogram, type StatsCard } from "@/lib/deckGrouping"
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    type ChartConfig,
} from "@/components/ui/chart"
import { Bar, BarChart, XAxis } from "recharts"

type CostCurveProps = {
    cards: StatsCard[]
}

export function CostCurve({ cards }: CostCurveProps) {
    const { t } = useTranslation()
    const chartConfig = {
        count: { label: t("deck.curveSeries"), color: "var(--color-accent)" },
    } satisfies ChartConfig
    const buckets = costHistogram(cards)
    // The tallest bars are red, the others grey (the fill comes with each entry).
    const peak = Math.max(...buckets.map((bucket) => bucket.count))
    const data = buckets.map((bucket) => ({ ...bucket, fill: bucket.count === peak ? "var(--color-accent)" : "var(--color-grey)" }))

    return (
        <ChartContainer config={chartConfig} className="cost-curve">
            <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={6} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Bar dataKey="count" radius={[6, 6, 6, 6]} />
            </BarChart>
        </ChartContainer>
    )
}
