import { useTranslation } from "react-i18next"
import { loadErrorKey } from "@/lib/apiErrors"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useDeleteDeck } from "@/lib/hooks/useDeleteDeck"
import { Delete02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"

type DeleteDeckButtonProps = {
    deckId: string
    deckName: string
    onDeleted?: () => void
    className?: string
}

export function DeleteDeckButton({ deckId, deckName, onDeleted, className }: DeleteDeckButtonProps) {
    const { t } = useTranslation()
    const [open, setOpen] = useState(false)
    const { mutate, reset, isPending, isError, error } = useDeleteDeck()

    function handleOpenChange(next: boolean) {
        if (isPending) return
        reset()
        setOpen(next)
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button variant="outline" size="icon-sm" className={className} aria-label={t("deck.deleteLabel", { name: deckName })}>
                    <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
                </Button>
            </DialogTrigger>
            <DialogContent showCloseButton={false}>
                <DialogHeader>
                    <DialogTitle>{t("deck.deleteTitle")}</DialogTitle>
                    <DialogDescription>{t("deck.deleteDescription", { name: deckName })}</DialogDescription>
                </DialogHeader>
                {isError && <p role="alert" className="text-destructive">{t(loadErrorKey(error, "deck.deleteError"))}</p>}
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline" disabled={isPending}>{t("common.cancel")}</Button>
                    </DialogClose>
                    <Button
                        variant="destructive"
                        disabled={isPending}
                        onClick={() => mutate(deckId, { onSuccess: onDeleted })}
                    >
                        {isPending ? t("deck.deleting") : t("deck.delete")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
