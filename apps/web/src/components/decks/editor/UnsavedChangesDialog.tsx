import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useEffect } from "react"
import { useBlocker } from "react-router"

// Retient l'utilisateur qui quitte la page alors qu'il reste des changements.
export function UnsavedChangesDialog({ when }: { when: boolean }) {
    const { t } = useTranslation()
    // Changer un filtre du catalogue ne quitte pas la page.
    const blocker = useBlocker(({ currentLocation, nextLocation }) => when && currentLocation.pathname !== nextLocation.pathname)

    // Fermeture ou rechargement de l'onglet : seul le navigateur peut prévenir.
    useEffect(() => {
        if (!when) return
        const warn = (event: BeforeUnloadEvent) => event.preventDefault()
        window.addEventListener("beforeunload", warn)
        return () => window.removeEventListener("beforeunload", warn)
    }, [when])

    return (
        <Dialog open={blocker.state === "blocked"} onOpenChange={(open) => { if (!open) blocker.reset?.() }}>
            <DialogContent showCloseButton={false}>
                <DialogHeader>
                    <DialogTitle>{t("editor.leaveTitle")}</DialogTitle>
                    <DialogDescription>{t("editor.leaveDescription")}</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={() => blocker.reset?.()}>{t("editor.stay")}</Button>
                    <Button variant="destructive" onClick={() => blocker.proceed?.()}>{t("editor.leave")}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
