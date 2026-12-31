import { fetchCard, type CardListItemDto } from "@/api/cards";
import { useQueries } from "@tanstack/react-query";

// Les cartes du deck telles que servies dans sa langue, par code.
export function useDeckCards(codes: string[], lang: string) {
    return useQueries({
        queries: [...new Set(codes)].map((code) => ({
            queryKey: ['card', code, lang],
            queryFn: () => fetchCard(code, lang),
        })),
        combine: (results) => ({
            cards: new Map(results.flatMap(({ data }): [string, CardListItemDto][] => data ? [[data.code, data]] : [])),
            isPending: results.some((result) => result.isPending),
            isError: results.some((result) => result.isError && !result.data),
            error: results.find((result) => result.error)?.error,
            retry: () => results.forEach((result) => { if (result.isError) void result.refetch() }),
        }),
    })
}
