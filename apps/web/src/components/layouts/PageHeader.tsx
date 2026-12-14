import { cn } from "@/lib/utils"
import type { ReactNode } from "react"

type PageHeaderProps = {
    title: ReactNode
    // Boutons et menus, à droite du titre ; ils passent à la ligne faute de place.
    actions?: ReactNode
    actionsClassName?: string
}

// La même tête pour toutes les pages : le titre, ses actions, un filet.
export function PageHeader({ title, actions, actionsClassName }: PageHeaderProps) {
    return (
        <header className="shrink-0 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 md:px-7 pt-5 pb-3 border-b border-border">
            {/* La hauteur d'un bouton, pour qu'un titre seul donne la même tête. */}
            <div className="flex min-h-9 min-w-0 items-center">
                <h1 className="text-3xl">{title}</h1>
            </div>
            {actions && <div className={cn("flex flex-wrap items-center gap-2", actionsClassName)}>{actions}</div>}
        </header>
    )
}
