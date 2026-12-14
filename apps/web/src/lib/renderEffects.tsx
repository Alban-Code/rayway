import { Fragment, type ReactNode } from "react";

const ENTITIES: Record<string, string> = {
    "&nbsp;": "\u00A0",
    "&lt;": "<",
    "&gt;": ">",
}

function decode(s: string): string {
    return s.replace(/&nbsp;|&lt;|&gt;/g, (m) => ENTITIES[m] ?? m)
}

// Une carte sans effet porte "-" à la place du texte.
export function hasEffectText(text: string | null): text is string {
    return !!text && text !== "-"
}

export type MentionKind = "type" | "name"

// La famille d'un mot-clé fixe sa couleur et sa forme, reprises des cartes imprimées.
// Les libellés anglais et français se suivent. Un [..] absent d'ici est un nom cité.
const KEYWORDS: Record<string, string[]> = {
    timing: [
        "On Play", "Jouée", "When Attacking", "En attaquant", "On Block", "En bloquant", "On K.O.", "En cas de KO",
        "Activate: Main", "Activation : Principale", "Main", "Principale", "Your Turn", "Votre tour",
        "Opponent's Turn", "Tour adverse", "On Your Opponent's Attack", "Attaque adverse",
        "End of Your Turn", "Fin de votre tour",
    ],
    once: ["Once Per Turn", "Une fois par tour"],
    counter: ["Counter", "Contre"],
    trigger: ["Trigger", "Déclenchement"],
    ability: [
        "Blocker", "Bloqueur", "Rush", "Initiative", "Rush: Character", "Initiative : Personnage",
        "Double Attack", "Double attaque", "Banish", "Exil", "Unblockable", "Imblocable",
    ],
}

const KEYWORD_KINDS = new Map(Object.entries(KEYWORDS).flatMap(([kind, labels]) => labels.map((l) => [l, kind] as const)))

function keywordKind(label: string): string | undefined {
    if (/^DON!!\s*x/.test(label)) return "don"
    // Le français met des espaces insécables avant « : ».
    return KEYWORD_KINDS.get(label.replace(/\s+/g, " "))
}

// Tous les [..] d'un effet : mots-clés et noms cités confondus.
export function extractBracketLabels(raw: string): string[] {
    return [...new Set([...raw.matchAll(/\[([^\]]+)\]/g)].map((m) => decode(m[1])))]
}

// Les textes enchaînent les capacités sans retour à la ligne, alors que la carte en ouvre une à chacune :
// après une phrase ou un rappel de règle terminé, ou après un mot-clé autonome comme [Bloqueur].
function startsAbility(before: string): boolean {
    if (/\n\s*$/.test(before)) return false
    const text = decode(before).trimEnd()
    const previous = text.match(/\[([^\]]+)\]$/)
    return previous ? keywordKind(previous[1]) === "ability" : /[.)]$/.test(text)
}

// `wrap` laisse l'appelant rendre un jeton survolable (type ou nom de carte) ; il renvoie `node` tel quel sinon.
export function renderEffect(raw: string, wrap?: (kind: MentionKind, label: string, node: ReactNode, ctx: { before: string; after: string }) => ReactNode): ReactNode {
    // 1) <br> → \n  (le <p> garde whitespace-pre-line pour les afficher)
    const text = raw.replace(/<br\s*\/?>/gi, "\n")

    // 2) découpe en GARDANT les tokens (grâce au groupe capturant ( ) )
    //    "[Jouée] foo {Tribu}" → ["", "[Jouée]", " foo ", "{Tribu}", ""]
    const parts = text.split(/(\[[^\]]+\]|\{[^}]+\})/)

    // 3) chaque morceau → soit une string (texte), soit un <span> stylé
    let offset = 0
    return parts.map((part, i) => {
        // texte brut avant/après le jeton, pour que l'appelant lise la phrase autour
        const ctx = { before: text.slice(0, offset), after: text.slice(offset + part.length) }
        offset += part.length
        // {Tribu} → exemple COMPLET
        if (part.startsWith("{")) {
            const label = decode(part.slice(1, -1))
            const node = <span className="fx-type">{label}</span>
            return <Fragment key={i}>{wrap ? wrap("type", label, node, ctx) : node}</Fragment>
        }

        if (part.startsWith("[")) {
            const label = decode(part.slice(1, -1))
            const kind = keywordKind(label)
            if (kind) return (
                <Fragment key={i}>
                    {startsAbility(ctx.before) && "\n"}
                    <span className={`fx-kw fx-kw--${kind}`}>{label}</span>
                </Fragment>
            )
            const node = `[${label}]`
            return <Fragment key={i}>{wrap ? wrap("name", label, node, ctx) : node}</Fragment>
        }

        return decode(part)
    })
}