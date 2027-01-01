import { api } from "./client"

export type ProductDto = {
    code: string
    name: string
}

export async function fetchProducts(lang: string): Promise<ProductDto[]> {
    const qs = lang !== "en" ? `?lang=${lang}` : ''

    return api<ProductDto[]>(`/products${qs}`)
}

// Les produits sans numéro se désignent par leur seul nom.
export function productLabel({ code, name }: ProductDto): string {
    return code === "PROMO" || code === "OTHER" ? name : `${code} ${name}`
}
