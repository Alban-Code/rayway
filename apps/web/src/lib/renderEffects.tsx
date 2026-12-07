import { Fragment, type ReactNode } from "react";

const ENTITIES: Record<string, string> = {
    "&nbsp;": "\u00A0",
    "&lt;": "<",
    "&gt;": ">",
}

function decode(s: string): string {
    return s.replace(/&nbsp;|&lt;|&gt;/g, (m) => ENTITIES[m] ?? m)
}

export type MentionKind = "type" | "name"

// Les [..] qui ne sont pas des DON!! peuvent être des mots-clés OU des noms de carte : on ne peut pas les distinguer ici.
export function extractBracketLabels(raw: string): string[] {
    return [...new Set([...raw.matchAll(/\[([^\]]+)\]/g)].map((m) => decode(m[1])))]
}

// `wrap` laisse l'appelant rendre un jeton survolable (type ou nom de carte) ; il renvoie `node` tel quel sinon.
export function renderEffect(raw: string, wrap?: (kind: MentionKind, label: string, node: ReactNode) => ReactNode): ReactNode {
    // 1) <br> → \n  (le <p> garde whitespace-pre-line pour les afficher)
    const text = raw.replace(/<br\s*\/?>/gi, "\n")

    // 2) découpe en GARDANT les tokens (grâce au groupe capturant ( ) )
    //    "[Jouée] foo {Tribu}" → ["", "[Jouée]", " foo ", "{Tribu}", ""]
    const parts = text.split(/(\[[^\]]+\]|\{[^}]+\})/)

    // 3) chaque morceau → soit une string (texte), soit un <span> stylé
    return parts.map((part, i) => {
        // {Tribu} → exemple COMPLET
        if (part.startsWith("{")) {
            const label = decode(part.slice(1, -1))
            const node = <span className="fx-type">{label}</span>
            return <Fragment key={i}>{wrap ? wrap("type", label, node) : node}</Fragment>
        }

        if (part.startsWith("[")) {
            const inner = part.slice(1, -1)
            const isDon = inner.includes("DON!!")
            const label = decode(inner)
            const node = <span className={isDon ? "fx-kw fx-kw--don" : "fx-kw"}>{label}</span>
            return <Fragment key={i}>{wrap && !isDon ? wrap("name", label, node) : node}</Fragment>
        }

        return decode(part)
    })
}