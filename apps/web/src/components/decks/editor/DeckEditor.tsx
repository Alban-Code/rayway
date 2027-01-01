import { useTranslation } from "react-i18next"
import type { ParseKeys } from "i18next"
import type { CardListItemDto, Category } from "@/api/cards"
import { CardCatalog } from "@/components/cards/CardCatalog"
import { LangFallbackBadge } from "@/components/cards/LangFallbackBadge"
import type { ThumbState } from "@/components/cards/list/CardThumb"
import { DeckStats } from "@/components/decks/detail/DeckStats"
import { ChangeLeaderDialog } from "@/components/decks/editor/ChangeLeaderDialog"
import { DeckLanguageSelect } from "@/components/decks/editor/DeckLanguageSelect"
import { DeckLineList } from "@/components/decks/editor/DeckLineList"
import { UnsavedChangesDialog } from "@/components/decks/editor/UnsavedChangesDialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { buildDeckPayload, deckFieldsSchema, defaultDeckName, isSameDeck, saveErrorKey, type DeckFields } from "@/lib/deckDraft"
import { addCard, addCopy, canAddCard, changeIllustration, convertIllustration, convertLines, copiesOf, DECK_SIZE, deckSize, isDeckComplete, leaderChange, chosenIllustration, mainIllustration, removeCard, toStatsCards, type DeckLine } from "@/lib/deckEditing"
import { languageOnly, leaderPickerSearch, withLanguage, type EditorHistoryState, type SavedDeck } from "@/lib/editorHistory"
import { useCardsFilter } from "@/lib/hooks/useCardsFilter"
import { useDeckCards } from "@/lib/hooks/useDeckCards"
import { loadErrorKey } from "@/lib/apiErrors"
import { useSaveDeck } from "@/lib/hooks/useSaveDeck"
import { MAX_DECK_DESCRIPTION, MAX_DECK_NAME } from "@/lib/limits"
import { idColorStyle } from "@/lib/idStyle"
import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { Link, useLocation, useNavigate } from "react-router"

const DECK_CATEGORIES: readonly Category[] = ["Character", "Event", "Stage"]
const LEADER_CATEGORIES: readonly Category[] = ["Leader"]
const PANELS = [["cards", "editor.cardsPanel"], ["stats", "editor.statsPanel"]] as const
// Le panneau du deck prend de la place : des colonnes selon la largeur restante, pour garder des vignettes lisibles.
const CATALOG_COLUMNS = "grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] min-[2560px]:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))]"

type DeckEditorProps = {
    leader: CardListItemDto
    // Le deck enregistré qu'on modifie ; absent pour un nouveau deck.
    existing?: SavedDeck
    // Illustration du Leader d'un nouveau deck ; par défaut, la première.
    leaderVariantCode?: string
}

export function DeckEditor({ leader: openedWith, existing, leaderVariantCode }: DeckEditorProps) {
    const { t } = useTranslation()
    const location = useLocation()
    const navigate = useNavigate()
    const historyState = location.state as EditorHistoryState | null
    // La langue du deck est celle de l'adresse : le catalogue la suit.
    const { lang, setLang } = useCardsFilter()

    const [leaderCard, setLeaderCard] = useState(openedWith)

    // L'éditeur n'occupe qu'une entrée d'historique (voir useCardsFilter) : revenir en arrière ne doit pas changer la langue du deck.
    // La langue du deck y est aussi écrite : changer celle de l'interface ne doit pas la changer.
    useEffect(() => {
        if (location.state !== null && new URLSearchParams(location.search).get("lang") === lang) return
        navigate({ pathname: location.pathname, search: withLanguage(location.search, lang) }, { replace: true, state: location.state ?? {} })
    }, [location, navigate, lang])

    const [initial] = useState(() => ({
        deckId: existing?.deckId,
        fields: existing?.fields ?? { name: defaultDeckName(leaderCard.name), description: "" },
        languageCode: existing?.languageCode ?? lang,
        leader: existing?.leader ?? chosenIllustration(leaderCard, leaderVariantCode),
        lines: existing?.lines ?? [],
    }))
    // Lignes telles qu'ajoutées ; `lines` les donne dans la langue actuelle du deck.
    const [addedLines, setLines] = useState<DeckLine[]>(initial.lines)
    const [addedLeader, setDeckLeader] = useState(initial.leader)
    const translated = useDeckCards([leaderCard.code, ...addedLines.map((line) => line.card.code)], lang)
    const lines = convertLines(addedLines, translated.cards)
    // La carte choisie dépanne tant que la réponse n'est pas là.
    const leader = translated.cards.get(leaderCard.code) ?? leaderCard
    const deckLeader = addedLeader && convertIllustration(addedLeader, translated.cards.get(leaderCard.code))
    // Non nul tant que la grille des Leaders remplace le catalogue : les filtres à retrouver si on renonce.
    const [catalogSearch, setCatalogSearch] = useState<string | null>(null)
    const [pendingLeader, setPendingLeader] = useState<CardListItemDto | null>(null)
    const pickingLeader = catalogSearch !== null
    const [panel, setPanel] = useState<(typeof PANELS)[number][0]>("cards")
    // Référence pour savoir s'il reste des changements à enregistrer.
    const [savedDeck, setSavedDeck] = useState(() => initial.leader && buildDeckPayload(initial.leader, initial.fields, initial.lines, initial.languageCode))

    const { register, handleSubmit, control, formState: { errors } } = useForm<DeckFields>({ resolver: zodResolver(deckFieldsSchema), defaultValues: initial.fields })
    const { name, description } = useWatch({ control, defaultValue: initial.fields })
    const { mutate, deckId, isPending, isSuccess, isError, error } = useSaveDeck(initial.deckId)

    const deck = deckLeader && buildDeckPayload(deckLeader, { name: name ?? "", description: description ?? "" }, lines, lang)
    const hasUnsavedChanges = !!deck && (!savedDeck || !isSameDeck(savedDeck, deck))

    function save(fields: DeckFields) {
        const savedLeader = deckLeader
        if (!savedLeader) return
        const sent = buildDeckPayload(savedLeader, fields, lines, lang)
        mutate(sent, {
            onSuccess: ({ id }) => {
                setSavedDeck(sent)
                // Les filtres ont pu changer pendant l'envoi : on reprend ceux de la barre d'adresse.
                navigate({ pathname: location.pathname, search: window.location.search }, { replace: true, state: { ...historyState, savedDeckId: id } })
            },
        })
    }

    const leaderImage = (leader.variants.find((v) => v.variantCode === deckLeader?.variantCode) ?? leader.variants[0])?.imageUrl

    function replaceSearch(search: string) {
        navigate({ pathname: location.pathname, search }, { replace: true, state: location.state })
    }

    // La grille des Leaders ne reprend pas les filtres du catalogue, qui la videraient.
    function openLeaderPicker() {
        setCatalogSearch(location.search)
        replaceSearch(languageOnly(location.search))
    }

    function closeLeaderPicker() {
        replaceSearch(leaderPickerSearch(catalogSearch ?? "", location.search))
        setCatalogSearch(null)
    }

    function applyLeader(card: CardListItemDto) {
        const change = leaderChange(leader.code, lines, card)
        if (!change) return
        setLeaderCard(card)
        setDeckLeader(change.leader)
        setLines(change.lines)
        setPendingLeader(null)
        setCatalogSearch(null)
        // Les filtres et la page valaient pour les couleurs de l'ancien Leader.
        replaceSearch(languageOnly(location.search))
    }

    function chooseLeader(card: CardListItemDto) {
        if (card.code === leader.code) return closeLeaderPicker()
        const change = leaderChange(leader.code, lines, card)
        if (change?.needsConfirmation) setPendingLeader(card)
        else applyLeader(card)
    }

    function leaderThumbState(card: CardListItemDto): ThumbState {
        return {
            disabled: !mainIllustration(card),
            label: card.code === leader.code ? t("editor.currentLeader", { name: card.name }) : card.name,
        }
    }

    function thumbState(card: CardListItemDto): ThumbState {
        const copies = copiesOf(lines, card.code)
        return {
            disabled: !canAddCard(lines, card),
            label: copies ? t("editor.inDeck", { name: card.name, count: copies }) : card.name,
            badge: copies > 0 && <span aria-hidden="true" className="code absolute bottom-1 right-1 rounded-full bg-primary text-primary-foreground text-sm font-semibold px-2">×{copies}</span>,
        }
    }

    return (
        <div className="flex h-full min-h-0">
            <div className="flex-1 min-w-0">
                {/* Une grille par Leader : les cartes d'une recherche précédente ne restent pas cliquables. */}
                {pickingLeader
                    ? <CardCatalog
                        key="leaders"
                        hideLanguage
                        title={t("cards.chooseLeader")}
                        imposed={{ categories: LEADER_CATEGORIES }}
                        onCardClick={chooseLeader}
                        thumbState={leaderThumbState}
                        gridClassName={CATALOG_COLUMNS}
                    />
                    : <CardCatalog
                        key={leader.code}
                        title={t("cards.catalog")}
                        hideLanguage
                        imposed={{ colors: leader.colors, categories: DECK_CATEGORIES }}
                        onCardClick={(card) => setLines((current) => addCard(current, card))}
                        thumbState={thumbState}
                        gridClassName={CATALOG_COLUMNS}
                    />}
            </div>

            <aside className="w-[clamp(28rem,36vw,44rem)] shrink-0 border-l border-border bg-[var(--color-chrome)]" style={idColorStyle(leader.colors)}>
                <form className="flex flex-col h-full" onSubmit={handleSubmit(save)} noValidate>
                    <div className="flex items-start gap-4 p-4 border-b border-border">
                        {leaderImage && <img src={leaderImage} alt="" className="w-24 shrink-0" />}
                        <div className="flex-1 min-w-0 flex flex-col gap-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="flex items-center gap-2 font-medium">
                                    {t("deck.leader", { name: leader.name })}
                                    <LangFallbackBadge requested={lang} served={[leader.language, deckLeader?.languageCode]} />
                                </p>
                                <Button type="button" variant="outline" size="sm" onClick={pickingLeader ? closeLeaderPicker : openLeaderPicker}>
                                    {pickingLeader ? t("editor.keepLeader") : t("editor.changeLeader")}
                                </Button>
                            </div>
                            <div className="flex flex-col gap-1">
                                <label htmlFor="deck-name" className="text-sm font-medium">{t("editor.name")}</label>
                                <Input id="deck-name" maxLength={MAX_DECK_NAME} aria-invalid={!!errors.name} {...register("name")} />
                                {errors.name && <p role="alert" className="text-sm text-destructive">{t(errors.name.message as ParseKeys)}</p>}
                            </div>
                            <div className="flex flex-col gap-1">
                                <label htmlFor="deck-description" className="text-sm font-medium">{t("editor.description")} <span className="text-muted-foreground">{t("editor.optional")}</span></label>
                                <Textarea id="deck-description" maxLength={MAX_DECK_DESCRIPTION} className="min-h-9 max-h-20" {...register("description")} />
                            </div>
                            <DeckLanguageSelect value={lang} onChange={setLang} />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 px-4 py-2 border-b border-border">
                        <p className="flex gap-3 text-sm font-medium">
                            <span className="code">{deckSize(lines)}/{DECK_SIZE}</span>
                            <span>{isDeckComplete(lines) ? t("editor.complete") : t("editor.building")}</span>
                        </p>
                        <div className="flex gap-2">
                            {PANELS.map(([value, label]) => (
                                <Button key={value} type="button" size="sm" variant={panel === value ? "default" : "outline"} aria-pressed={panel === value} onClick={() => setPanel(value)}>
                                    {t(label)}
                                </Button>
                            ))}
                        </div>
                    </div>

                    <div className="flex-1 min-h-0 overflow-auto">
                        {panel === "cards"
                            ? <DeckLineList
                                lines={lines}
                                requestedLang={lang}
                                onAdd={(variantCode) => setLines((current) => addCopy(current, variantCode))}
                                onRemove={(variantCode) => setLines((current) => removeCard(current, variantCode))}
                                // Sur les lignes converties : ce sont les cartes que montre le sélecteur.
                                onChangeIllustration={(from, to, count) => setLines(changeIllustration(lines, from, to, count))}
                            />
                            : <div className="p-3"><DeckStats cards={toStatsCards(lines)} /></div>}
                    </div>

                    <div className="flex flex-col gap-2 p-4 border-t border-border">
                        {translated.isError && (
                            <p role="alert" className="text-sm text-destructive">
                                {t(loadErrorKey(translated.error, "editor.translationError"))}{" "}
                                <Button type="button" variant="link" className="h-auto p-0" onClick={translated.retry}>{t("common.retry")}</Button>
                            </p>
                        )}
                        {!deckLeader && <p role="alert" className="text-sm text-destructive">{t("editor.noLeaderArt")}</p>}
                        {isError && <p role="alert" className="text-sm text-destructive">{t("editor.notSaved")} {t(saveErrorKey(error))}</p>}
                        <div className="flex items-center gap-3">
                            <Button type="submit" disabled={!deckLeader || isPending || translated.isPending || translated.isError}>
                                {isPending ? t("editor.saving") : t("editor.save")}
                            </Button>
                            {deckId && <Button asChild variant="link"><Link to={`/decks/${deckId}`}>{t("editor.view")}</Link></Button>}
                        </div>
                        <p role="status" className="text-sm text-muted-foreground">{isSuccess && !hasUnsavedChanges && t("editor.saved")}</p>
                    </div>
                </form>
            </aside>

            {pendingLeader && <ChangeLeaderDialog
                leaderName={pendingLeader.name}
                cardCount={deckSize(lines)}
                onConfirm={() => applyLeader(pendingLeader)}
                onCancel={() => setPendingLeader(null)}
            />}
            <UnsavedChangesDialog when={hasUnsavedChanges} />
        </div>
    )
}
