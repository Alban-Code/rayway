import type { QueryClient } from "@tanstack/react-query";

// Après un changement, une liste en cache non affichée est périmée : on la jette.
export function refreshDeckLists(queryClient: QueryClient) {
    queryClient.removeQueries({ queryKey: ['decks'], type: 'inactive' })
    return queryClient.invalidateQueries({ queryKey: ['decks'] })
}
