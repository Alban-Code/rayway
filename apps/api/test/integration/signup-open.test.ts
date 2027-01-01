import { register } from './session.js';

describe('inscription ouverte par configuration', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  // En production aussi : c'est ainsi que l'inscription publique ouvrira.
  it('accepte une adresse absente de la liste quand SIGNUP_MODE=open', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('SIGNUP_MODE', 'open');
    const { createTestApp } = await import('./app.js');
    const app = await createTestApp();

    const res = await register(app, 'Nami');

    expect(res.status).toBe(200);
    await app.close();
  });
});
