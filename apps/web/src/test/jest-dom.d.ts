import type { TestingLibraryMatchers } from '@testing-library/jest-dom/matchers'

declare module 'vitest' {
    // Les paramètres doivent porter les noms de ceux de vitest pour que les interfaces fusionnent, même inutilisés.
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
    interface Assertion<R, T> extends TestingLibraryMatchers<any, R> {}
}
