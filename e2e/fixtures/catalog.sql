-- Le catalogue des tests de bout en bout : des cartes inventées, sans ingestion ni image du commerce.
-- Écrit en SQL : le schéma reste celui des migrations, et l'image de production n'embarque aucun jeu d'essai.
INSERT INTO "Language" (code, name) VALUES ('en', 'English'), ('fr', 'Français');

INSERT INTO "CardSet" (id, code, name) VALUES ('e2e', 'E2E', 'E2E');

INSERT INTO "Card" (id, code, category, colors, cost, power, life, attributes, rarity, "setId", "updatedAt") VALUES
  ('e2e-leader', 'E2E-001', 'Leader',    '{Red}',  NULL, 5000, 5,    '{}', 'L', 'e2e', now()),
  ('e2e-recrue', 'E2E-002', 'Character', '{Red}',  1,    2000, NULL, '{}', 'C', 'e2e', now()),
  ('e2e-veteran','E2E-003', 'Character', '{Red}',  4,    6000, NULL, '{}', 'R', 'e2e', now()),
  ('e2e-intrus', 'E2E-004', 'Character', '{Blue}', 2,    3000, NULL, '{}', 'C', 'e2e', now());

INSERT INTO "CardTranslation" (id, "cardId", "languageCode", name)
SELECT card.id || '-' || lang.code, card.id, lang.code, card.name
FROM (VALUES
  ('e2e-leader', 'Leader de test'),
  ('e2e-recrue', 'Recrue de test'),
  ('e2e-veteran', 'Vétéran de test'),
  ('e2e-intrus', 'Intrus bleu de test')
) AS card (id, name)
CROSS JOIN "Language" AS lang;

-- Une illustration par carte, qui pointe sur la même image dans les deux langues.
INSERT INTO "CardVariant" (id, "cardId", "variantCode", "updatedAt")
SELECT id, id, code, now() FROM "Card";

INSERT INTO "CardVariantImage" (id, "variantId", "languageCode", "sourceUrl", "storageKey")
SELECT variant.id || '-' || lang.code, variant.id, lang.code, 'https://example.test/card.png', 'card.png'
FROM "CardVariant" AS variant
CROSS JOIN "Language" AS lang;
