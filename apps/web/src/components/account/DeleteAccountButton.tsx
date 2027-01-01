import { useState, type FormEvent } from "react"
import { useTranslation } from "react-i18next"
import type { ParseKeys } from "i18next"
import { useNavigate } from "react-router"
import { Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { deleteUser } from "@/lib/auth-client"
import { authErrorKey } from "@/lib/authErrors"

export function DeleteAccountButton({ className }: { className?: string }) {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const [open, setOpen] = useState(false)
    const [password, setPassword] = useState("")
    const [isDeleting, setIsDeleting] = useState(false)
    const [serverError, setServerError] = useState<ParseKeys | null>(null)

    function handleOpenChange(next: boolean) {
        if (isDeleting) return
        // Le mot de passe ne reste pas dans une boîte refermée.
        setPassword("")
        setServerError(null)
        setOpen(next)
    }

    async function handleSubmit(event: FormEvent) {
        event.preventDefault()
        setIsDeleting(true)
        setServerError(null)

        const { error } = await deleteUser({ password })

        if (error) {
            setServerError(authErrorKey(error, "errors.deleteAccount"))
            setIsDeleting(false)
            return
        }

        navigate("/sign-in")
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button type="button" variant="outline" size="lg" className={className}>{t("account.deleteAccount")}</Button>
            </DialogTrigger>
            <DialogContent showCloseButton={false}>
                <DialogHeader>
                    <DialogTitle>{t("account.deleteTitle")}</DialogTitle>
                    <DialogDescription>{t("account.deleteDescription")}</DialogDescription>
                </DialogHeader>
                <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                    <div className="field">
                        <label className="lbl" htmlFor="delete-password">{t("auth.password")}</label>
                        <div className="input">
                            <Lock size={14} />
                            <input id="delete-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                        </div>
                    </div>
                    {serverError && <p role="alert" className="text-destructive">{t(serverError)}</p>}
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="outline" disabled={isDeleting}>{t("common.cancel")}</Button>
                        </DialogClose>
                        <Button type="submit" variant="destructive" disabled={!password || isDeleting}>
                            {isDeleting ? t("account.deleting") : t("account.deleteConfirm")}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
