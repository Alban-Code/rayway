import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../src/generated/prisma/client.js';
import type { Prisma } from '../../src/generated/prisma/client.js';
import catalogJson from './fixtures/catalog.json' with { type: 'json' };
import { assertTestDatabase } from './test-database.js';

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
  ]);
}

beforeEach(async () => {
  await truncateAllTables();
  await insertCatalog();
});

afterAll(async () => {
  await prisma.$disconnect();
});
