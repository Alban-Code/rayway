import { fetchDeck } from "@/api/decks";
import { useQuery } from "@tanstack/react-query";

export function useDeckDetail(deckId: string, options?: { refetchOnMount: 'always' }) {
    return useQuery({
        queryKey: ['deck', deckId],
        queryFn: () => fetchDeck(deckId),
        ...options,
    })
}