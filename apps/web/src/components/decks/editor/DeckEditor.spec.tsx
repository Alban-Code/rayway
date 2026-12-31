import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { savedDeck } from '@/test/decks'
import { addNami, openNewDeck } from '@/test/editor'
import { apiUrl, server } from '@/test/server'

it('envoie le Leader, les cartes et les quantités à l’enregistrement', async () => {
    const sent: unknown[] = []
    const { user } = openNewDeck()
    server.use(http.post(apiUrl('/decks'), async ({ request }) => {
        sent.push(await request.json())
        return HttpResponse.json(savedDeck, { status: 201 })
    }))

    await addNami(user)
    await addNami(user)
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('Deck saved.')).toBeInTheDocument()
    expect(sent).toEqual([{
        name: 'Deck Roronoa Zoro',
        description: '',
        languageCode: 'en',
        leader: { variantCode: 'OP01-001', languageCode: 'en' },
        cards: [{ variantCode: 'OP01-016', languageCode: 'en', quantity: 2 }],
    }])
})

it('explique le refus de l’API et garde le deck en cours', async () => {
    const { user } = openNewDeck()
    server.use(http.post(apiUrl('/decks'), () => HttpResponse.json(
        { code: 'DECK_TOO_MANY_COPIES', message: 'message brut de l’API' },
        { status: 400 },
    )))

    await addNami(user)
    await user.clear(screen.getByLabelText('Name'))
    await user.type(screen.getByLabelText('Name'), 'Mon deck')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('The deck was not saved. A deck cannot have more than 4 copies of a card.')
    expect(screen.getByLabelText('Name')).toHaveValue('Mon deck')
    expect(screen.getByRole('img', { name: 'Nami, ×1' })).toBeInTheDocument()
})
