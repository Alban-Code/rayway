import { fetchCard } from "@/api/cards";
import { cardCodesOf, savedDeckFrom } from "@/lib/deckLoading";
import type { SavedDeck } from "@/lib/editorHistory";
import { useDeckDetail } from "@/lib/hooks/useDeckDetail";
import { useQueries } from "@tanstack/react-query";
import { useState } from "react";

// Le deck à modifier, avec ses cartes du catalogue.
export function useSavedDeck(deckId: string) {
    const deck = useDeckDetail(deckId, { refetchOnMount: 'always' })
    // Le deck en cache peut être ancien : on attend la réponse du serveur avant de le reprendre.
    const data = deck.isFetchedAfterMount ? deck.data : undefined

    const cards = useQueries({
        queries: (data ? cardCodesOf(data) : []).map((code) => ({
            queryKey: ['card', code, data!.languageCode],
            queryFn: () => fetchCard(code, data!.languageCode),
        })),
    })

    // Une fois repris, le deck ne change plus : un rechargement ne doit pas effacer la saisie.
    const [loaded, setLoaded] = useState<{ saved: SavedDeck, leaderCode: string }>()
    if (!loaded && data && cards.every((card) => card.data)) {
        setLoaded({ saved: savedDeckFrom(data, cards.map((card) => card.data!)), leaderCode: data.leader.code })
    }

    return {
        loaded,
        isError: !loaded && ((!data && deck.isError) || cards.some((card) => card.isError)),
        error: deck.error ?? cards.find((card) => card.error)?.error,
    }
}
