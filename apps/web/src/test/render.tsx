import { routes } from '@/routes'
import { resetSession } from './session'
import '@/i18n'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createBrowserRouter, RouterProvider } from 'react-router'

// L'application entière, ouverte à une adresse : les vraies routes et leurs gardes.
export function renderApp(path: string) {
    // Ici et non après le test précédent : la session est redemandée aux réponses que ce test a déclarées.
    resetSession()
    window.history.replaceState(null, '', path)
    const router = createBrowserRouter(routes)
    // Sans nouvelle tentative : un refus de l'API s'affiche tout de suite.
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
        <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />
        </QueryClientProvider>,
    )
    return { router, user: userEvent.setup() }
}
