import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { nami } from '@/test/decks'
import { renderApp } from '@/test/render'
import { apiUrl, server, signedOut } from '@/test/server'

const requested: string[][] = []
const searches: URLSearchParams[] = []

beforeEach(() => {
    requested.length = 0
    searches.length = 0
    server.use(
        signedOut(),
        http.get(apiUrl('/cards'), ({ request }) => {
            searches.push(new URL(request.url).searchParams)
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

it('filtre par blocs, à choix multiple, conservés dans l’adresse', async () => {
    const { user, router } = renderApp('/cards')

    await user.click(await screen.findByRole('button', { name: 'Block 3' }))
    await user.click(screen.getAllByRole('button', { name: 'Block 4' })[0])

    await waitFor(() => expect(searches.at(-1)?.getAll('blocks')).toEqual(['3', '4']))
    expect(router.state.location.search).toBe('?blocks=3&blocks=4')

    await user.click(screen.getByRole('button', { name: 'Remove Block 3' }))

    await waitFor(() => expect(searches.at(-1)?.getAll('blocks')).toEqual(['4']))
})

it('filtre par légalité et revient à toutes les cartes', async () => {
    const { user, router } = renderApp('/cards')

    await user.click(await screen.findByRole('combobox', { name: 'Legality' }))
    await user.click(await screen.findByRole('option', { name: 'Standard legal' }))

    await waitFor(() => expect(searches.at(-1)?.get('legality')).toBe('standard'))
    expect(router.state.location.search).toBe('?legality=standard')

    await user.click(screen.getByRole('button', { name: 'Remove Standard legal' }))

    await waitFor(() => expect(searches.at(-1)?.get('legality')).toBeNull())
    expect(router.state.location.search).toBe('')
})

it('signale les cartes bannies', async () => {
    server.use(http.get(apiUrl('/cards'), () => HttpResponse.json({ items: [{ ...nami, banned: true }], total: 1, page: 1, limit: 30 })))
    renderApp('/cards')

    expect(await screen.findByText('Banned')).toBeInTheDocument()
})

it('signale sur la fiche les cartes interdites avec celle-ci', async () => {
    server.use(http.get(apiUrl('/cards/:code'), () => HttpResponse.json({ ...nami, bannedPairs: [{ code: 'OP11-067', name: 'Charlotte Katakuri' }] })))
    renderApp('/cards/OP01-016')

    expect(await screen.findByText('Banned with Charlotte Katakuri (OP11-067)')).toBeInTheDocument()
})
