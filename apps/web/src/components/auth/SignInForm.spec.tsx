import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { renderApp } from '@/test/render'
import { apiUrl, catalog, server, signedOut } from '@/test/server'

it('affiche le message traduit quand les identifiants sont refusés', async () => {
    server.use(
        signedOut(),
        catalog(), // l'illustration de la page de connexion
        http.post(apiUrl('/auth/sign-in/email'), () => HttpResponse.json(
            { code: 'INVALID_EMAIL_OR_PASSWORD', message: 'message brut de l’API' },
            { status: 401 },
        )),
    )
    const { user } = renderApp('/sign-in')

    await user.type(await screen.findByLabelText('Email'), 'luffy@grandline.test')
    await user.type(screen.getByLabelText('Password'), 'mauvais-mot-de-passe')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument()
    expect(screen.queryByText('message brut de l’API')).not.toBeInTheDocument()
})
