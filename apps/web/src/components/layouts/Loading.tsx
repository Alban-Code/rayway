import { useTranslation } from "react-i18next"
import type { PropsWithChildren } from "react"

// Entoure des squelettes : l'attente n'est dite qu'aux lecteurs d'écran.
export function Loading({ className, children }: PropsWithChildren<{ className?: string }>) {
    const { t } = useTranslation()
    return (
        <div role="status" className={className}>
            <span className="sr-only">{t("common.loading")}</span>
            {children}
        </div>
    )
}
