import type { CardListItemDto } from "@/api/cards"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { buildDeckPayload, deckFieldsSchema, defaultDeckName, saveErrorMessage, type DeckFields } from "@/lib/deckDraft"
import { useSaveDeck } from "@/lib/hooks/useSaveDeck"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { Link, useLocation, useNavigate } from "react-router"

// Gardé dans l'historique : revenir sur l'éditeur reprend ce deck au lieu d'en créer un second.
type SavedDeck = { deckId: string, fields: DeckFields }

export function DeckForm({ leader }: { leader: CardListItemDto }) {
    const location = useLocation()
    const navigate = useNavigate()
    const previous = location.state as SavedDeck | null
    const defaultValues = previous?.fields ?? { name: defaultDeckName(leader.name), description: "" }
    const { register, handleSubmit, control, formState: { errors } } = useForm<DeckFields>({ resolver: zodResolver(deckFieldsSchema), defaultValues })
    const { mutate, deckId, variables, isPending, isSuccess, isError, error } = useSaveDeck(previous?.deckId)
    const { name, description } = useWatch({ control, defaultValue: defaultValues })

    // La confirmation ne vaut que tant que la saisie correspond à ce qui a été envoyé.
    const isSaved = isSuccess && variables.name === name?.trim() && variables.description === description?.trim()
    const canSave = leader.variants.length > 0

    function save(fields: DeckFields) {
        const deck = buildDeckPayload(leader, fields)
        if (!deck) return
        mutate(deck, {
            onSuccess: (saved) => {
                const state: SavedDeck = { deckId: saved.id, fields }
                navigate(location, { replace: true, state })
            },
        })
    }

    return (
        <form className="flex-1 min-w-0 flex flex-col gap-4" onSubmit={handleSubmit(save)} noValidate>
            <div className="flex flex-col gap-1">
                <label htmlFor="deck-name" className="text-sm font-medium">Nom</label>
                <Input id="deck-name" aria-invalid={!!errors.name} {...register("name")} />
                {errors.name && <p role="alert" className="text-sm text-destructive">{errors.name.message}</p>}
            </div>

            <div className="flex flex-col gap-1">
                <label htmlFor="deck-description" className="text-sm font-medium">Description <span className="text-muted-foreground">(facultative)</span></label>
                <Textarea id="deck-description" {...register("description")} />
            </div>

            {!canSave && <p role="alert" className="text-destructive">Ce Leader n'a aucune illustration : le deck ne peut pas être enregistré.</p>}
            {isError && <p role="alert" className="text-destructive">Le deck n'a pas été enregistré. {saveErrorMessage(error)}</p>}

            <div className="flex items-center gap-4">
                <Button type="submit" disabled={!canSave || isPending}>
                    {isPending ? "Enregistrement…" : "Enregistrer"}
                </Button>
                <p role="status" className="text-sm text-muted-foreground">{isSaved && "Deck enregistré."}</p>
                {deckId && <Button asChild variant="link"><Link to={`/decks/${deckId}`}>Voir le deck</Link></Button>}
            </div>
        </form>
    )
}
