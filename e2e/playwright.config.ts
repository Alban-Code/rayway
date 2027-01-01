import { defineConfig, devices } from '@playwright/test';

// Les parcours critiques, dans un vrai navigateur, contre la stack de production montée par global-setup.ts.
export default defineConfig({
  testDir: '.',
  globalSetup: './global-setup.ts',
  outputDir: './test-results',
  // Un seul compte d'un parcours à l'autre, et une limite de débit comptée par adresse : un à la fois.
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { outputFolder: './report', open: 'never' }]] : 'list',
  use: {
    ...devices['Desktop Chrome'],
    // « chrome » ou « msedge » pour prendre un navigateur déjà installé.
    channel: process.env.E2E_BROWSER_CHANNEL,
    baseURL: 'http://localhost',
    locale: 'fr-FR',
    trace: 'retain-on-failure',
  },
});
