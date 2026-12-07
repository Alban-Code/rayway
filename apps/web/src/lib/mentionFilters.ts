export type MentionFilters = {
    category?: "Leader" | "Character" | "Event" | "Stage"
    costs?: number[]
    excludeNames?: string[]
}

const MAX_COST = 10

const CATS: Record<string, MentionFilters["category"]> = {
    leader: "Leader", character: "Character", event: "Event", stage: "Stage",
    personnage: "Character", événement: "Event", evenement: "Event", lieu: "Stage",
}
const WORDS = "Leader|Character|Event|Stage|Personnage|[ÉéEe]vénement|Evenement|Lieu"
const toCategory = (w: string) => CATS[w.toLowerCase().replace(/[sx]$/, "")]
// « {A} or {B} » / « {A} ou {B} » : jetons précédents d'une même énumération
const CHAIN = "(?:\\{[^}]+\\}\\s+(?:or|ou)\\s+)*"

const LEADER_CONDITION = new RegExp(`Leader (?:has the|est de type)\\s+${CHAIN}$`, "i") // « Leader has the {X} type » / « votre Leader est de type {X} »
const CATEGORY_BEFORE = new RegExp(`(${WORDS})(?:s|x)?\\s+de type\\s+${CHAIN}$`, "i") // FR : « carte Personnage de type {X} »
const TYPE_BEFORE = new RegExp(`de type\\s+${CHAIN}$`, "i")
const CATEGORY_AFTER = new RegExp(`^(?:\\s+or\\s+\\{[^}]+\\})*\\s+type\\s+(${WORDS})s?\\b`, "i") // EN : « {X} type Character »

// Fin du groupe nominal : virgule, « : », « ; » ou fin de phrase, hors des [Noms] (qui peuvent contenir « , » ou « . »).
function clauseOf(s: string): string {
    const masked = s.replace(/\[[^\]]*\]/g, (m) => "_".repeat(m.length))
    const end = masked.search(/[:;,]|\.(?=\s|$)/)
    return end < 0 ? s : s.slice(0, end)
}

// Lit la phrase autour d'un {Type} pour affiner la recherche (anglais et français).
export function mentionFilters(before: string, after: string): MentionFilters {
    if (LEADER_CONDITION.test(before)) return { category: "Leader" }

    const f: MentionFilters = {}
    let clause: string
    const pre = before.match(CATEGORY_BEFORE)
    const post = after.match(CATEGORY_AFTER)
    if (pre) {
        f.category = toCategory(pre[1])
        clause = clauseOf(after)
    } else if (post) {
        f.category = toCategory(post[1])
        clause = clauseOf(after.slice(post[0].length))
    } else if (TYPE_BEFORE.test(before)) {
        // FR sans catégorie (« carte de type {X} autre que [Nom] ») : on lit quand même le complément
        clause = clauseOf(after)
    } else return {}

    const c = clause.match(/(?:cost of|coût de) (\d+)(?: (?:or|ou) (less|more|moins|plus))?/i)
    if (c) {
        const n = Number(c[1])
        const dir = c[2]?.toLowerCase()
        const [lo, hi] = dir === "less" || dir === "moins" ? [0, n] : dir ? [n, MAX_COST] : [n, n]
        f.costs = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
    }

    const ex = clause.match(/(?:other than|autre que) \[([^\]]+)\]/i)
    if (ex) f.excludeNames = [ex[1]]

    return f
}
