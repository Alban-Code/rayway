import { screen } from '@testing-library/react'
import { setUiLanguage } from '@/i18n'
import { renderApp } from '@/test/render'
import { catalog, server, signedOut } from '@/test/server'

beforeEach(() => {
    server.use(signedOut(), catalog())
})

afterEach(() => { setUiLanguage('en') })

it('se lit sans être connecté', async () => {
    const { router } = renderApp('/privacy')

    expect(await screen.findByRole('heading', { name: 'Privacy' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/privacy')
})

it('se lit en français', async () => {
    setUiLanguage('fr')
    renderApp('/privacy')

    expect(await screen.findByRole('heading', { name: 'Confidentialité' })).toBeInTheDocument()
})

it('est proposée depuis la page de connexion', async () => {
    const { user, router } = renderApp('/sign-in')

    await user.click(await screen.findByRole('link', { name: 'Privacy' }))

    expect(router.state.location.pathname).toBe('/privacy')
})
