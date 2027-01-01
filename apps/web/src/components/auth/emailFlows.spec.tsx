import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { renderApp } from '@/test/render'
import { apiUrl, catalog, server, signedIn, signedOut } from '@/test/server'

const EMAIL = 'nami@grandline.test'

// Le corps de chaque appel à une route, pour vérifier ce que l'écran envoie.
function captureBodies(path: string, response: () => Response = () => HttpResponse.json({ status: true })) {
    const bodies: unknown[] = []
    server.use(http.post(apiUrl(path), async ({ request }) => {
        bodies.push(await request.json())
        return response()
    }))
    return bodies
}

beforeEach(() => {
    server.use(signedOut(), catalog())
})

describe("vérification de l'adresse", () => {
    it('après l’inscription, demande de consulter ses e-mails et permet un nouvel envoi', async () => {
        captureBodies('/auth/sign-up/email', () => HttpResponse.json({ token: null, user: { email: EMAIL } }))
        const resent = captureBodies('/auth/send-verification-email')
        const { user } = renderApp('/sign-up')

        await user.type(await screen.findByLabelText('Name'), 'Nami')
        await user.type(screen.getByLabelText('Email'), EMAIL)
        await user.type(screen.getByLabelText('Password'), 'mot-de-passe-de-test')
        await user.click(screen.getByRole('button', { name: 'Create account' }))

        expect(await screen.findByText('Check your email')).toBeInTheDocument()
        expect(screen.getByText(new RegExp(EMAIL))).toBeInTheDocument()

        await user.click(screen.getByRole('button', { name: 'Send the email again' }))

        expect(await screen.findByText('Email sent')).toBeInTheDocument()
        expect(resent).toEqual([{ email: EMAIL }])
    })

    it('renvoie au même écran un compte non vérifié qui se connecte', async () => {
        captureBodies('/auth/sign-in/email', () => HttpResponse.json({ code: 'EMAIL_NOT_VERIFIED' }, { status: 403 }))
        const { user, router } = renderApp('/sign-in')

        await user.type(await screen.findByLabelText('Email'), EMAIL)
        await user.type(screen.getByLabelText('Password'), 'mot-de-passe-de-test')
        await user.click(screen.getByRole('button', { name: 'Sign in' }))

        expect(await screen.findByText('Check your email')).toBeInTheDocument()
        expect(router.state.location.pathname).toBe('/check-email')
    })

    it('dit qu’un lien périmé ne vaut plus, et comment en obtenir un autre', async () => {
        renderApp('/verify-email?error=TOKEN_EXPIRED')

        expect(await screen.findByText('This link is no longer valid')).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/sign-in')
    })

    it('ouvre le profil à qui revient du lien connecté', async () => {
        server.use(signedIn())
        const { router } = renderApp('/verify-email')

        await waitFor(() => expect(router.state.location.pathname).toBe('/account'))
    })
})

describe('mot de passe oublié', () => {
    it('demande un lien sans dire si l’adresse a un compte', async () => {
        const requested = captureBodies('/auth/request-password-reset')
        const { user } = renderApp('/sign-in')

        await user.click(await screen.findByRole('link', { name: 'Forgot your password?' }))
        await user.type(await screen.findByLabelText('Email'), EMAIL)
        await user.click(screen.getByRole('button', { name: 'Send the link' }))

        expect(await screen.findByText(/If an account exists for this address/)).toBeInTheDocument()
        expect(requested).toEqual([{ email: EMAIL, redirectTo: `${window.location.origin}/reset-password` }])
    })

    it('enregistre le nouveau mot de passe avec le jeton du lien', async () => {
        const reset = captureBodies('/auth/reset-password')
        const { user } = renderApp('/reset-password?token=jeton')

        await user.type(await screen.findByLabelText('New password'), 'un-autre-mot-de-passe')
        await user.click(screen.getByRole('button', { name: 'Change password' }))

        expect(await screen.findByText('Your password has been changed')).toBeInTheDocument()
        expect(reset).toEqual([{ newPassword: 'un-autre-mot-de-passe', token: 'jeton' }])
    })

    it('propose de redemander un lien quand celui-ci ne vaut plus', async () => {
        renderApp('/reset-password?error=INVALID_TOKEN')

        expect(await screen.findByText('This link is no longer valid')).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Ask for a new link' })).toHaveAttribute('href', '/forgot-password')
    })
})

it('dit à l’API dans quelle langue écrire les e-mails', async () => {
    let language: string | null = null
    server.use(http.post(apiUrl('/auth/request-password-reset'), ({ request }) => {
        language = request.headers.get('accept-language')
        return HttpResponse.json({ status: true })
    }))
    const { user } = renderApp('/forgot-password')

    await user.type(await screen.findByLabelText('Email'), EMAIL)
    await user.click(screen.getByRole('button', { name: 'Send the link' }))

    await waitFor(() => expect(language).toBe('en'))
})
