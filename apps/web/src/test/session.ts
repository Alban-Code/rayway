import { authClient } from '@/lib/auth-client'

// Better Auth garde la session dans un magasin global : sans cela, un test hériterait de la précédente.
export function resetSession() {
    const atom = authClient.$store.atoms.session
    atom.set({ ...atom.get(), data: null, error: null, isPending: true, isRefetching: false })
    authClient.$store.notify('$sessionSignal')
}
