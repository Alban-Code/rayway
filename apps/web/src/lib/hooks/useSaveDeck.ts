import { createDeck, updateDeck, type CreateDeckDto } from "@/api/decks";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

// Le premier enregistrement crée le deck, les suivants le mettent à jour.
export function useSaveDeck() {
    const queryClient = useQueryClient()
    const [deckId, setDeckId] = useState<string>()

    const mutation = useMutation({
        mutationFn: (deck: CreateDeckDto) => deckId ? updateDeck(deckId, deck) : createDeck(deck),
        onSuccess: (saved) => {
            setDeckId(saved.id)
            queryClient.setQueryData(['deck', saved.id], saved)
            // une liste en cache non affichée ignore ce deck : on la jette
            queryClient.removeQueries({ queryKey: ['decks'], type: 'inactive' })
            return queryClient.invalidateQueries({ queryKey: ['decks'] })
        },
    })

    return { ...mutation, deckId }
}
