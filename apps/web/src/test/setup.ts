import * as matchers from '@testing-library/jest-dom/matchers'
import { cleanup } from '@testing-library/react'
import { cleanStores } from 'nanostores'
import { server } from './server'

// Pas d'import « jest-dom/vitest » : installé à la racine, il n'y trouve pas le vitest de l'application.
expect.extend(matchers)

// Ce que jsdom ne fournit pas et que les écrans appellent.
window.matchMedia ??= (query: string) => ({
    matches: false, media: query, onchange: null,
    addEventListener: () => {}, removeEventListener: () => {},
    addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false,
})
globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} }
Element.prototype.scrollTo ??= () => {}
// Appelées par les listes déroulantes Radix.
Element.prototype.scrollIntoView ??= () => {}
Element.prototype.hasPointerCapture ??= () => false

// L'erreur rendue à fetch peut être avalée par l'écran : on la retient pour faire échouer le test.
const unhandled: string[] = []
server.events.on('request:unhandled', ({ request }) => { unhandled.push(`${request.method} ${request.url}`) })

// Dès le chargement, avant que les modules testés ne gardent une référence à fetch.
server.listen({ onUnhandledRequest: 'error' })

afterEach(() => {
    cleanup()
    server.resetHandlers()
    expect(unhandled.splice(0), 'requêtes réseau non simulées').toEqual([])
})

afterAll(async () => {
    // Better Auth libère la session une seconde après son dernier abonné : le fichier peut finir avant, et le
    // minuteur tomber une fois jsdom détruit. On la libère tant que window existe.
    const { authClient } = await import('@/lib/auth-client')
    cleanStores(authClient.$store.atoms.session)
    server.close()
})
