import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

type ChangeLeaderDialogProps = {
    leaderName: string
    cardCount: number
    onConfirm: () => void
    onCancel: () => void
}

export function ChangeLeaderDialog({ leaderName, cardCount, onConfirm, onCancel }: ChangeLeaderDialogProps) {
    return (
        <Dialog open onOpenChange={(open) => { if (!open) onCancel() }}>
            <DialogContent showCloseButton={false}>
                <DialogHeader>
                    <DialogTitle>Changer de Leader ?</DialogTitle>
                    <DialogDescription>
                        {leaderName} mènera le deck, qui repart de zéro : {cardCount > 1 ? `ses ${cardCount} cartes seront retirées` : "sa carte sera retirée"}. Le nom du deck est conservé.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={onCancel}>Annuler</Button>
                    <Button variant="destructive" onClick={onConfirm}>Vider et changer</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
