import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

type ChangeLeaderDialogProps = {
    leaderName: string
    cardCount: number
    onConfirm: () => void
    onCancel: () => void
}

export function ChangeLeaderDialog({ leaderName, cardCount, onConfirm, onCancel }: ChangeLeaderDialogProps) {
    const { t } = useTranslation()
    return (
        <Dialog open onOpenChange={(open) => { if (!open) onCancel() }}>
            <DialogContent showCloseButton={false}>
                <DialogHeader>
                    <DialogTitle>{t("editor.changeLeaderTitle")}</DialogTitle>
                    <DialogDescription>
                        {t("editor.changeLeaderDescription", { name: leaderName, count: cardCount })}
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={onCancel}>{t("common.cancel")}</Button>
                    <Button variant="destructive" onClick={onConfirm}>{t("editor.emptyAndChange")}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
