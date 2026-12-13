import type { CardListItemDto, Category } from "@/api/cards"
import { CardCatalog } from "@/components/cards/CardCatalog"
import type { ThumbState } from "@/components/cards/list/CardThumb"
import { DeckStats } from "@/components/decks/detail/DeckStats"
import { DeckLineList } from "@/components/decks/editor/DeckLineList"
import { UnsavedChangesDialog } from "@/components/decks/editor/UnsavedChangesDialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { buildDeckPayload, deckFieldsSchema, defaultDeckName, isSameDeck, saveErrorMessage, type DeckFields } from "@/lib/deckDraft"
import { addCard, canAddCard, copiesOf, DECK_SIZE, deckSize, isDeckComplete, mainIllustration, removeCard, toStatsCards, type DeckLine } from "@/lib/deckEditing"
import type { EditorHistoryState, SavedDeck } from "@/lib/editorHistory"
import { useSaveDeck } from "@/lib/hooks/useSaveDeck"
import { idColorStyle } from "@/lib/idStyle"
import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { Link, useLocation, useNavigate } from "react-router"

const DECK_CATEGORIES: readonly Category[] = ["Character", "Event", "Stage"]
const PANELS = [["cards", "Cartes"], ["stats", "Statistiques"]] as const

type DeckEditorProps = {
    leader: CardListItemDto
    // Le deck enregistré qu'on modifie ; absent pour un nouveau deck.
    existing?: SavedDeck
}

export function DeckEditor({ leader, existing }: DeckEditorProps) {
    const location = useLocation()
    const navigate = useNavigate()
    const historyState = location.state as EditorHistoryState | null

    const [initial] = useState(() => {
        // Un deck existant vient du serveur : l'historique du navigateur peut en garder un état périmé.
        const saved = existing ?? historyState?.saved
        return {
            deckId: saved?.deckId,
            fields: saved?.fields ?? { name: defaultDeckName(leader.name), description: "" },
            leader: saved?.leader ?? mainIllustration(leader),
            lines: saved?.lines ?? [],
        }
    })
    const [lines, setLines] = useState<DeckLine[]>(initial.lines)
    const [panel, setPanel] = useState<(typeof PANELS)[number][0]>("cards")
    // Référence pour savoir s'il reste des changements à enregistrer.
    const [savedDeck, setSavedDeck] = useState(() => initial.leader && buildDeckPayload(initial.leader, initial.fields, initial.lines))

    const { register, handleSubmit, control, formState: { errors } } = useForm<DeckFields>({ resolver: zodResolver(deckFieldsSchema), defaultValues: initial.fields })
    const { name, description } = useWatch({ control, defaultValue: initial.fields })
    const { mutate, deckId, isPending, isSuccess, isError, error } = useSaveDeck(initial.deckId)

    const deck = initial.leader && buildDeckPayload(initial.leader, { name: name ?? "", description: description ?? "" }, lines)
    const hasUnsavedChanges = !!deck && !!savedDeck && !isSameDeck(savedDeck, deck)

    function save(fields: DeckFields) {
        const savedLeader = initial.leader
        if (!savedLeader) return
        const sent = buildDeckPayload(savedLeader, fields, lines)
        mutate(sent, {
            onSuccess: ({ id }) => {
                setSavedDeck(sent)
                const saved: SavedDeck = { deckId: id, fields, leader: savedLeader, lines }
                // Les filtres ont pu changer pendant l'envoi : on reprend ceux de la barre d'adresse.
                navigate({ pathname: location.pathname, search: window.location.search }, { replace: true, state: { ...historyState, saved } })
            },
        })
    }

    const leaderImage = (leader.variants.find((v) => v.variantCode === initial.leader?.variantCode) ?? leader.variants[0])?.imageUrl

    function thumbState(card: CardListItemDto): ThumbState {
        const copies = copiesOf(lines, card.code)
        return {
            disabled: !canAddCard(lines, card),
            label: copies ? `${card.name}, ${copies} dans le deck` : card.name,
            badge: copies > 0 && <span aria-hidden="true" className="code absolute bottom-1 right-1 bg-foreground text-background text-sm font-semibold px-1.5">×{copies}</span>,
        }
    }

    return (
        <div className="flex h-full min-h-0">
            <div className="flex-1 min-w-0">
                <CardCatalog
                    title="Catalogue"
                    imposed={{ colors: leader.colors, categories: DECK_CATEGORIES }}
                    onCardClick={(card) => setLines((current) => addCard(current, card))}
                    thumbState={thumbState}
                />
            </div>

            <aside className="w-80 shrink-0 border-l-2 border-foreground bg-card" style={idColorStyle(leader.colors)}>
                <form className="flex flex-col h-full" onSubmit={handleSubmit(save)} noValidate>
                    <div className="flex flex-col gap-3 p-4 border-b border-border">
                        <div className="flex items-center gap-3">
                            {leaderImage && <img src={leaderImage} alt="" className="w-16" />}
                            <p className="font-medium">Leader : {leader.name}</p>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label htmlFor="deck-name" className="text-sm font-medium">Nom</label>
                            <Input id="deck-name" aria-invalid={!!errors.name} {...register("name")} />
                            {errors.name && <p role="alert" className="text-sm text-destructive">{errors.name.message}</p>}
                        </div>
                        <div className="flex flex-col gap-1">
                            <label htmlFor="deck-description" className="text-sm font-medium">Description <span className="text-muted-foreground">(facultative)</span></label>
                            <Textarea id="deck-description" {...register("description")} />
                        </div>
                    </div>

                    <p className="flex justify-between px-4 py-2 border-b border-border text-sm font-medium">
                        <span className="code">{deckSize(lines)}/{DECK_SIZE}</span>
                        <span>{isDeckComplete(lines) ? "Deck complet" : "Deck en construction"}</span>
                    </p>

                    <div className="flex gap-2 px-4 py-2 border-b border-border">
                        {PANELS.map(([value, label]) => (
                            <Button key={value} type="button" size="sm" variant={panel === value ? "default" : "outline"} aria-pressed={panel === value} onClick={() => setPanel(value)}>
                                {label}
                            </Button>
                        ))}
                    </div>

                    <div className="flex-1 min-h-0 overflow-auto">
                        {panel === "cards"
                            ? <DeckLineList lines={lines} onRemove={(variantCode) => setLines((current) => removeCard(current, variantCode))} />
                            : <div className="p-3"><DeckStats cards={toStatsCards(lines)} /></div>}
                    </div>

                    <div className="flex flex-col gap-2 p-4 border-t border-border">
                        {!initial.leader && <p role="alert" className="text-sm text-destructive">Ce Leader n'a aucune illustration : le deck ne peut pas être enregistré.</p>}
                        {isError && <p role="alert" className="text-sm text-destructive">Le deck n'a pas été enregistré. {saveErrorMessage(error)}</p>}
                        <div className="flex items-center gap-3">
                            <Button type="submit" disabled={!initial.leader || isPending}>
                                {isPending ? "Enregistrement…" : "Enregistrer"}
                            </Button>
                            {deckId && <Button asChild variant="link"><Link to={`/decks/${deckId}`}>Voir le deck</Link></Button>}
                        </div>
                        <p role="status" className="text-sm text-muted-foreground">{isSuccess && !hasUnsavedChanges && "Deck enregistré."}</p>
                    </div>
                </form>
            </aside>

            <UnsavedChangesDialog when={hasUnsavedChanges} />
        </div>
    )
}
