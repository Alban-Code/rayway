import type { CardListItemDto } from '@/api/cards'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'

// L'API simulée au niveau réseau : aucune réponse par défaut, chaque test déclare ce qu'il attend.
export const server = setupServer()

export const apiUrl = (path: string) => `http://localhost:3000/api${path}`

export function signedOut() {
    return http.get(apiUrl('/auth/get-session'), () => HttpResponse.json(null))
}

export function signedIn() {
    const date = '2026-01-01T00:00:00.000Z'
    return http.get(apiUrl('/auth/get-session'), () => HttpResponse.json({
        user: { id: 'luffy', name: 'Luffy', email: 'luffy@grandline.test', emailVerified: false, createdAt: date, updatedAt: date },
        session: { id: 'session', userId: 'luffy', token: 'token', expiresAt: '2999-01-01T00:00:00.000Z', createdAt: date, updatedAt: date },
    }))
}

// Le catalogue, pour les écrans qui le montrent.
export function catalog(items: CardListItemDto[] = []) {
    return http.get(apiUrl('/cards'), () => HttpResponse.json({ items, total: items.length, page: 1, limit: 24 }))
}
