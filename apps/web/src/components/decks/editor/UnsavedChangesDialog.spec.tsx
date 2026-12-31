import { screen, waitFor, within } from '@testing-library/react'
import { addNami, openNewDeck } from '@/test/editor'

// Quitter l'éditeur par le menu.
async function leaveFor(user: ReturnType<typeof openNewDeck>['user']) {
    await user.click(screen.getByRole('link', { name: 'Cards' }))
}

async function openChangedDeck() {
    const app = openNewDeck()
    await addNami(app.user)
    await leaveFor(app.user)
    return { ...app, dialog: await screen.findByRole('dialog', { name: 'Leave without saving?' }) }
}

it('prévient avant de quitter un deck modifié', async () => {
    const { router } = await openChangedDeck()

    expect(router.state.location.pathname).toBe('/decks/new/OP01-001')
})

it('reste dans l’éditeur, avec les modifications, quand on renonce', async () => {
    const { user, router, dialog } = await openChangedDeck()

    await user.click(within(dialog).getByRole('button', { name: 'Stay' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/decks/new/OP01-001')
    expect(screen.getByRole('img', { name: 'Nami, ×1' })).toBeInTheDocument()
})

it('quitte l’éditeur quand on confirme', async () => {
    const { user, router, dialog } = await openChangedDeck()

    await user.click(within(dialog).getByRole('button', { name: 'Leave' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/cards'))
})

it('quitte sans rien demander un deck non modifié', async () => {
    const { user, router } = openNewDeck()
    await screen.findByRole('button', { name: /^Nami/ })

    await leaveFor(user)

    await waitFor(() => expect(router.state.location.pathname).toBe('/cards'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
