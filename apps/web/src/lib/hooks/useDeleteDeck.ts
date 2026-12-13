import { deleteDeck } from "@/api/decks";
import { refreshDeckLists } from "@/lib/refreshDeckLists";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useDeleteDeck() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: deleteDeck,
        onSuccess: (_, deckId) => {
            queryClient.removeQueries({ queryKey: ['deck', deckId] })
            return refreshDeckLists(queryClient)
        },
    })
}
