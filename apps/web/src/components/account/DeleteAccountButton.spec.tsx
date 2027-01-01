import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { renderApp } from '@/test/render'
import { apiUrl, catalog, server, signedIn, signedOut } from '@/test/server'

// Le profil, et ce que l'API reçoit comme demandes de suppression.
function openAccount({ refused = false } = {}) {
    const bodies: unknown[] = []
    server.use(
        signedIn(),
        catalog(),
        http.post(apiUrl('/auth/delete-user'), async ({ request }) => {
            bodies.push(await request.json())
            if (refused) return HttpResponse.json({ code: 'INVALID_PASSWORD' }, { status: 400 })
            server.use(signedOut())
            return HttpResponse.json({ success: true })
        }),
    )
    return { ...renderApp('/account'), bodies }
}

async function askToDelete(user: ReturnType<typeof renderApp>['user']) {
    await user.click(await screen.findByRole('button', { name: 'Delete my account' }))
    return screen.findByRole('dialog', { name: 'Delete your account?' })
}

it('demande confirmation et mot de passe avant de supprimer', async () => {
    const { user, bodies } = openAccount()
    const dialog = await askToDelete(user)

    expect(within(dialog).getByRole('button', { name: 'Delete permanently' })).toBeDisabled()
    expect(bodies).toEqual([])
})

it('supprime le compte avec le mot de passe saisi, puis quitte le profil', async () => {
    const { user, router, bodies } = openAccount()
    const dialog = await askToDelete(user)

    await user.type(within(dialog).getByLabelText('Password'), 'mot-de-passe-de-test')
    await user.click(within(dialog).getByRole('button', { name: 'Delete permanently' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/sign-in'))
    expect(bodies).toEqual([{ password: 'mot-de-passe-de-test' }])
})

it('garde la boîte ouverte et dit que le mot de passe est faux', async () => {
    const { user, router } = openAccount({ refused: true })
    const dialog = await askToDelete(user)

    await user.type(within(dialog).getByLabelText('Password'), 'pas-le-bon')
    await user.click(within(dialog).getByRole('button', { name: 'Delete permanently' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Incorrect password')
    expect(router.state.location.pathname).toBe('/account')
})

it('oublie le mot de passe saisi quand on annule', async () => {
    const { user, bodies } = openAccount()
    const dialog = await askToDelete(user)
    await user.type(within(dialog).getByLabelText('Password'), 'mot-de-passe-de-test')

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    const reopened = await askToDelete(user)

    expect(within(reopened).getByLabelText('Password')).toHaveValue('')
    expect(bodies).toEqual([])
})
