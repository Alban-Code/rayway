import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { deckList, listedDeck } from '@/test/decks'
import { renderApp } from '@/test/render'
import { apiUrl, server, signedIn } from '@/test/server'

// La liste des decks, et ce que l'API reçoit comme suppressions.
function openDecks({ refused = false } = {}) {
    const deleted: string[] = []
    server.use(
        signedIn(),
        http.get(apiUrl('/decks'), () => HttpResponse.json(deckList(deleted.length && !refused ? [] : [listedDeck]))),
        http.delete(apiUrl('/decks/:id'), ({ params }) => {
            deleted.push(String(params.id))
            return refused ? new HttpResponse(null, { status: 500 }) : new HttpResponse(null, { status: 204 })
        }),
    )
    return { ...renderApp('/decks'), deleted }
}

async function askToDelete(user: ReturnType<typeof renderApp>['user']) {
    await user.click(await screen.findByRole('button', { name: 'Delete deck Zoro rouge' }))
    return screen.findByRole('dialog', { name: 'Delete this deck?' })
}

it('ne supprime rien tant que la suppression n’est pas confirmée', async () => {
    const { user, deleted } = openDecks()

    await askToDelete(user)

    expect(deleted).toEqual([])
})

it('garde le deck quand on annule', async () => {
    const { user, deleted } = openDecks()
    const dialog = await askToDelete(user)

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Zoro rouge' })).toBeInTheDocument()
    expect(deleted).toEqual([])
})

it('supprime le deck quand on confirme', async () => {
    const { user, deleted } = openDecks()
    const dialog = await askToDelete(user)

    await user.click(within(dialog).getByRole('button', { name: 'Delete' }))

    expect(await screen.findByText('No decks created yet')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Zoro rouge', hidden: true })).not.toBeInTheDocument()
    expect(deleted).toEqual(['deck-1'])
})

it('garde le deck affiché quand l’API refuse la suppression', async () => {
    const { user } = openDecks({ refused: true })
    const dialog = await askToDelete(user)

    await user.click(within(dialog).getByRole('button', { name: 'Delete' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Could not delete this deck. Please try again.')
    // La boîte de dialogue masque la page aux lecteurs d'écran, d'où `hidden`.
    expect(screen.getByRole('heading', { name: 'Zoro rouge', hidden: true })).toBeInTheDocument()
})
