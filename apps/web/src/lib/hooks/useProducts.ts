import { fetchProducts } from "@/api/products";
import { useQuery } from "@tanstack/react-query";

export function useProducts(lang: string) {
    return useQuery({
        queryKey: ['products', lang],
        queryFn: () => fetchProducts(lang)
    })
}
