import { CLIENT_IP_HEADER } from '../common/client-ip.js';
import { env } from '../common/env.js';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { PrismaClient } from '../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  trustedOrigins: [env.WEB_ORIGIN],
  advanced: {
    // Déjà la valeur en prod. Explicite, car Better Auth coupe la vérification quand il détecte NODE_ENV=test.
    disableOriginCheck: false,
    // La limite de débit se compte par adresse : jamais sur un en-tête que le client a pu écrire.
    ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] },
  },
});
