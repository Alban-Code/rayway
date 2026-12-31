import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  test: {
    globals: true,
    // Deux familles : la logique pure tourne sous Node, les écrans (*.spec.tsx) dans un DOM simulé.
    projects: [
      {
        extends: true,
        test: { name: 'unit', include: ['src/**/*.spec.ts'], environment: 'node' },
      },
      {
        extends: true,
        test: {
          name: 'components',
          include: ['src/**/*.spec.tsx'],
          environment: 'jsdom',
          setupFiles: ['src/test/setup.ts'],
          env: { VITE_API_URL: 'http://localhost:3000' },
        },
      },
    ],
  },
})
