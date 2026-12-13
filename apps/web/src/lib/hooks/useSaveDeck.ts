import { createDeck, updateDeck, type CreateDeckDto } from "@/api/decks";
import { refreshDeckLists } from "@/lib/refreshDeckLists";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

// Le premier enregistrement crée le deck, les suivants le mettent à jour.
export function useSaveDeck(savedDeckId?: string) {
    const queryClient = useQueryClient()
    const [deckId, setDeckId] = useState(savedDeckId)

    const mutation = useMutation({
        mutationFn: (deck: CreateDeckDto) => deckId ? updateDeck(deckId, deck) : createDeck(deck),
        onSuccess: (saved) => {
            setDeckId(saved.id)
            queryClient.setQueryData(['deck', saved.id], saved)
            return refreshDeckLists(queryClient)
        },
    })

    return { ...mutation, deckId }
}
