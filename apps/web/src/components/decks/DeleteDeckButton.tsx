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
    const [open, setOpen] = useState(false)
    const { mutate, reset, isPending, isError } = useDeleteDeck()

    function handleOpenChange(next: boolean) {
        if (isPending) return
        reset()
        setOpen(next)
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button variant="outline" size="icon-sm" className={className} aria-label={`Delete deck ${deckName}`}>
                    <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
                </Button>
            </DialogTrigger>
            <DialogContent showCloseButton={false}>
                <DialogHeader>
                    <DialogTitle>Delete this deck?</DialogTitle>
                    <DialogDescription>“{deckName}” will be permanently deleted.</DialogDescription>
                </DialogHeader>
                {isError && <p role="alert" className="text-destructive">Could not delete this deck. Please try again.</p>}
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline" disabled={isPending}>Cancel</Button>
                    </DialogClose>
                    <Button
                        variant="destructive"
                        disabled={isPending}
                        onClick={() => mutate(deckId, { onSuccess: onDeleted })}
                    >
                        {isPending ? "Deleting…" : "Delete"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
