import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useEffect } from "react"
import { useBlocker } from "react-router"

// Retient l'utilisateur qui quitte la page alors qu'il reste des changements.
export function UnsavedChangesDialog({ when }: { when: boolean }) {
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
                    <DialogTitle>Quitter sans enregistrer ?</DialogTitle>
                    <DialogDescription>Les changements de ce deck seront perdus.</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={() => blocker.reset?.()}>Rester</Button>
                    <Button variant="destructive" onClick={() => blocker.proceed?.()}>Quitter</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
