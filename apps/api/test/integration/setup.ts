import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../src/generated/prisma/client.js';
import type { Prisma } from '../../src/generated/prisma/client.js';
import catalogJson from './fixtures/catalog.json' with { type: 'json' };
import { assertTestDatabase } from './test-database.js';
import { outbox } from './outbox.js';

// Aucun vrai e-mail : le transport SMTP est remplacé, les messages s'empilent dans outbox.
vi.mock('nodemailer', async () => {
  const { outbox } = await import('./outbox.js');
  return {
    default: {
      createTransport: () => ({
        sendMail: (mail: (typeof outbox)[number]) => {
          outbox.push(mail);
          return Promise.resolve();
        },
      }),
    },
  };
});

// Le JSON type les enums en `string` : on lui redonne les types Prisma.
const catalog = catalogJson as unknown as {
  languages: Prisma.LanguageCreateManyInput[];
  sets: Prisma.CardSetCreateManyInput[];
  cards: Prisma.CardCreateManyInput[];
  cardTranslations: Prisma.CardTranslationCreateManyInput[];
  variants: Prisma.CardVariantCreateManyInput[];
  variantImages: Prisma.CardVariantImageCreateManyInput[];
  types: Prisma.TypeCreateManyInput[];
  typeTranslations: Prisma.TypeTranslationCreateManyInput[];
  cardTypes: Prisma.CardTypeCreateManyInput[];
  products: Prisma.ProductCreateManyInput[];
  productTranslations: Prisma.ProductTranslationCreateManyInput[];
  imageProducts: Prisma.CardImageProductCreateManyInput[];
};

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: assertTestDatabase(process.env.DATABASE_URL),
  }),
});

async function truncateAllTables() {
  // La liste est lue dans Postgres : une nouvelle table du schéma sera vidée sans toucher à ce fichier.
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`
        SELECT tablename FROM pg_tables
        WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  const list = tables.map((t) => `"${t.tablename}"`).join(', ');
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${list} CASCADE`);
}

// L'ordre compte : une ligne ne peut être insérée qu'après celles que ses clés étrangères désignent.
async function insertCatalog() {
  await prisma.$transaction([
    prisma.language.createMany({ data: catalog.languages }),
    prisma.cardSet.createMany({ data: catalog.sets }),
    prisma.card.createMany({ data: catalog.cards }),
    prisma.cardTranslation.createMany({ data: catalog.cardTranslations }),
    prisma.cardVariant.createMany({ data: catalog.variants }),
    prisma.cardVariantImage.createMany({ data: catalog.variantImages }),
    prisma.type.createMany({ data: catalog.types }),
    prisma.typeTranslation.createMany({ data: catalog.typeTranslations }),
    prisma.cardType.createMany({ data: catalog.cardTypes }),
    prisma.product.createMany({ data: catalog.products }),
    prisma.productTranslation.createMany({ data: catalog.productTranslations }),
    prisma.cardImageProduct.createMany({ data: catalog.imageProducts }),
  ]);
}

beforeEach(async () => {
  outbox.length = 0;
  await truncateAllTables();
  await insertCatalog();
});

afterAll(async () => {
  await prisma.$disconnect();
});
