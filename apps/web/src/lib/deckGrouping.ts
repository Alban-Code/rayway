import type { Category } from "@/api/cards";
import type { DeckCardDto } from "@/api/decks";

const DECK_CATEGORY_ORDER = ["Character", "Event", "Stage"] as const satisfies readonly Category[];
type DeckCategory = (typeof DECK_CATEGORY_ORDER)[number];

// Ce que les statistiques lisent d'une carte, qu'elle vienne d'un deck enregistré ou de l'éditeur.
export type StatsCard = Pick<DeckCardDto, "category" | "cost" | "counterAmount" | "quantity">;

// Counter values printed on One Piece cards. A card without counter (null)
// counts as 0, as in the catalogue filter. Off-values stay out of the breakdown.
const COUNTER_VALUES = [0, 1000, 2000] as const;

export const CATEGORY_LABELS: Record<string, string> = {
    Character: "Personnages",
    Event: "Events",
    Stage: "Stages",
};

function byCostThenName(a: DeckCardDto, b: DeckCardDto) {
    return (a.cost ?? Infinity) - (b.cost ?? Infinity) || a.name.localeCompare(b.name);
}

export function groupByCategory(cards: DeckCardDto[]): Array<{ category: Category, cards: DeckCardDto[] }> {

    const grouped = new Map<Category, DeckCardDto[]>()
    for (const card of cards) {
        const bucket = grouped.get(card.category)
        if (bucket) bucket.push(card)
        else grouped.set(card.category, [card]);
    }

    return DECK_CATEGORY_ORDER.flatMap((category) => {
        const group = grouped.get(category);
        return group ? [{ category, cards: group.sort(byCostThenName) }] : [];
    });
}

export function costHistogram(cards: StatsCard[]) {
    const buckets = []
    for (let i = 0; i < 11; i++) {
        buckets.push({ label: i, count: 0 });
    }

    for (const card of cards) {
        if (card.cost === null) {
            continue;
        }
        buckets[Math.min(card.cost, 10)].count += card.quantity;
    }

    return buckets;
}

export function categoryCounts(cards: StatsCard[]): Record<DeckCategory, number> {
    const counts: Record<DeckCategory, number> = { Character: 0, Event: 0, Stage: 0 };

    for (const card of cards) {
        if ((DECK_CATEGORY_ORDER as readonly Category[]).includes(card.category)) {
            counts[card.category as DeckCategory] += card.quantity;
        }
    }

    return counts;
}

export function counterHistogram(cards: StatsCard[]) {
    const buckets = COUNTER_VALUES.map((value) => ({ value, count: 0 }));

    for (const card of cards) {
        const index = COUNTER_VALUES.indexOf((card.counterAmount ?? 0) as (typeof COUNTER_VALUES)[number]);
        if (index !== -1) {
            buckets[index].count += card.quantity;
        }
    }

    return buckets;
}