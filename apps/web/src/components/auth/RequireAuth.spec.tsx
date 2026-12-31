import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { deckList } from '@/test/decks'
import { renderApp } from '@/test/render'
import { apiUrl, catalog, server, signedIn, signedOut } from '@/test/server'

const decks = () => http.get(apiUrl('/decks'), () => HttpResponse.json(deckList([])))

it('renvoie vers la connexion une personne déconnectée qui ouvre ses decks', async () => {
    server.use(signedOut(), catalog())
    const { router } = renderApp('/decks')

    expect(await screen.findByRole('button', { name: 'Sign in' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/sign-in')
})

it('affiche ses decks à une personne connectée', async () => {
    server.use(signedIn(), decks())
    const { router } = renderApp('/decks')

    expect(await screen.findByRole('heading', { name: 'My decks' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/decks')
})

it('attend la réponse sur la session avant de rediriger', async () => {
    let answer = () => {}
    let asked = false
    const answered = new Promise<void>((resolve) => { answer = resolve })
    server.use(
        http.get(apiUrl('/auth/get-session'), async () => {
            asked = true
            await answered
            return HttpResponse.json(null)
        }),
        catalog(),
    )
    const { router } = renderApp('/decks')

    await waitFor(() => expect(asked).toBe(true))
    expect(router.state.location.pathname).toBe('/decks')

    answer()
    await waitFor(() => expect(router.state.location.pathname).toBe('/sign-in'))
})
