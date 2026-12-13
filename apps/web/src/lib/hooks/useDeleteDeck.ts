import { deleteDeck } from "@/api/decks";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useDeleteDeck() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: deleteDeck,
        onSuccess: (_, deckId) => {
            queryClient.removeQueries({ queryKey: ['deck', deckId] })
            // une liste en cache non affichée contient encore le deck : on la jette
            queryClient.removeQueries({ queryKey: ['decks'], type: 'inactive' })
            return queryClient.invalidateQueries({ queryKey: ['decks'] })
        },
    })
}
