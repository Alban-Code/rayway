import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { setUiLanguage } from '@/i18n'
import { renderApp } from '@/test/render'
import { apiUrl, catalog, server, signedOut } from '@/test/server'

beforeEach(() => {
    server.use(signedOut(), catalog())
})

afterEach(() => { setUiLanguage('en') })

it.each([
    ['fr', { name: 'Nom', email: 'E-mail', password: 'Mot de passe', submit: 'Créer le compte' }, 'Les inscriptions sont sur invitation'],
    ['en', { name: 'Name', email: 'Email', password: 'Password', submit: 'Create account' }, 'Sign-ups are by invitation only'],
] as const)('annonce en « %s » à qui n’est pas invité que les inscriptions sont sur invitation', async (language, labels, message) => {
    server.use(http.post(apiUrl('/auth/sign-up/email'), () => HttpResponse.json({ code: 'SIGNUP_INVITE_ONLY' }, { status: 403 })))
    setUiLanguage(language)
    const { user } = renderApp('/sign-up')

    await user.type(await screen.findByLabelText(labels.name), 'Nami')
    await user.type(screen.getByLabelText(labels.email), 'nami@grandline.test')
    await user.type(screen.getByLabelText(labels.password), 'mot-de-passe-de-test')
    await user.click(screen.getByRole('button', { name: labels.submit }))

    expect(await screen.findByRole('alert')).toHaveTextContent(message)
})
