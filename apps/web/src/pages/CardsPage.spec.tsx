import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { nami } from '@/test/decks'
import { renderApp } from '@/test/render'
import { apiUrl, server, signedOut } from '@/test/server'

const requested: string[][] = []

beforeEach(() => {
    requested.length = 0
    server.use(
        signedOut(),
        http.get(apiUrl('/cards'), ({ request }) => {
            requested.push(new URL(request.url).searchParams.getAll('products'))
            return HttpResponse.json({ items: [nami], total: 1, page: 1, limit: 30 })
        }),
        http.get(apiUrl('/types'), () => HttpResponse.json([])),
        http.get(apiUrl('/products'), () => HttpResponse.json([
            { code: 'OP-01', name: 'ROMANCE DAWN' },
            { code: 'PRB-01', name: 'THE BEST' },
            { code: 'PROMO', name: 'Promotion card' },
        ])),
    )
})

it('filtre le catalogue par extension, choisie par son nom ou son code', async () => {
    const { user, router } = renderApp('/cards')

    await user.type(await screen.findByPlaceholderText('Search a set…'), 'best')
    await user.click(await screen.findByRole('option', { name: 'PRB-01 THE BEST' }))

    await waitFor(() => expect(requested.at(-1)).toEqual(['PRB-01']))
    expect(router.state.location.search).toBe('?products=PRB-01')
})

it('reprend les extensions de l’adresse et permet de les retirer', async () => {
    const { user } = renderApp('/cards?products=OP-01&products=PROMO')

    await user.click(await screen.findByRole('button', { name: 'Remove Promotion card' }))

    await waitFor(() => expect(requested.at(-1)).toEqual(['OP-01']))
    expect(screen.getByRole('button', { name: 'Remove OP-01 ROMANCE DAWN' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear all' }))

    await waitFor(() => expect(requested.at(-1)).toEqual([]))
})
