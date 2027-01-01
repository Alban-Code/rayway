import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { leader, nami } from './decks'
import { renderApp } from './render'
import { apiUrl, catalog, server, signedIn } from './server'

// L'éditeur d'un nouveau deck Zoro, avec Nami dans le catalogue.
export function openNewDeck() {
    server.use(
        signedIn(),
        catalog([nami]),
        http.get(apiUrl('/types'), () => HttpResponse.json([])), // le filtre par type du catalogue
        http.get(apiUrl('/products'), () => HttpResponse.json([])), // le filtre par extension
        http.get(apiUrl('/cards/:code'), ({ params }) => HttpResponse.json([leader, nami].find((card) => card.code === params.code))),
    )
    return renderApp('/decks/new/OP01-001?lang=en')
}

export async function addNami(user: ReturnType<typeof renderApp>['user']) {
    await user.click(await screen.findByRole('button', { name: /^Nami/ }))
}
