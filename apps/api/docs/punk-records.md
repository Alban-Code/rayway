# punk-records data source

Reference for the [buhbbl/punk-records](https://github.com/buhbbl/punk-records) JSON dataset — Rayway's canonical source for the card catalog. Use this doc when working on `apps/api/src/ingestion/punk-records/`.

---

## 1. What it is

- A public GitHub repository ([buhbbl/punk-records](https://github.com/buhbbl/punk-records)) containing the full One Piece TCG catalog as JSON.
- Auto-generated weekly by a Rust scraper ([Coko7/vegapull](https://github.com/Coko7/vegapull)) that pulls from Bandai's official multi-language sites.
- License: AGPL on the tooling; the data itself is Bandai copyright (do not redistribute as a competing dataset, but using it to power a client product is fine).
- No prices, no banlist — pure catalog only (bans come from the official site, §10).

Languages currently published: `english`, `french`, `japanese`, `chinese-hongkong`, `chinese-taiwan`, `thai`, `english-asia`.

---

## 2. Repository layout

```
punk-records/
├── english/
│   ├── cards/
│   │   ├── 569001/                    ← pack_id (numeric, Bandai product ID)
│   │   │   ├── ST01-001.json          ← one card file per variant
│   │   │   ├── ST01-002.json
│   │   │   └── …
│   │   ├── 569102/
│   │   │   ├── OP02-001.json
│   │   │   ├── OP02-001_p1.json       ← parallel variants are separate files
│   │   │   └── …
│   │   └── …
│   ├── data/                          ← unused by us
│   ├── index/                         ← unused by us
│   ├── manifest.json
│   └── packs.json                     ← `[{ pack_id, name, … }]` — useful for isStarter refinement
├── french/
│   ├── cards/
│   │   ├── 622015/                    ← ⚠️ pack_id differs from EN even for the same product
│   │   └── …
│   └── …
└── …
```

**Critical gotcha:** `pack_id` is **per-language**. The same OP02 booster has different `pack_id`s in EN (`569102`) and FR (`622015`). **Never** use `pack_id` to match the same card across languages — use the card's `id` field (the variant code, stable across languages).

---

## 3. Card JSON schema

Every card file is a flat object with this shape:

```json
{
  "id": "OP02-001_p1",
  "pack_id": "569102",
  "name": "Edward.Newgate",
  "rarity": "Leader",
  "category": "Leader",
  "img_url": "../images/cardlist/card/OP02-001_p1.png?251017",
  "img_full_url": "https://en.onepiece-cardgame.com/images/cardlist/card/OP02-001_p1.png?251017",
  "colors": ["Red"],
  "cost": 6,
  "attributes": ["Special"],
  "power": 6000,
  "counter": null,
  "types": ["The Four Emperors", "Whitebeard Pirates"],
  "effect": "[End of Your Turn] Add 1 card from the top of your Life cards to your hand.",
  "trigger": null
}
```

### Fields we map to the schema

| JSON field | Type | Maps to | Notes |
|---|---|---|---|
| `id` | string | `CardVariant.variantCode` | The actual variant code, with `_pN`/`_rN` suffix if any. Stable across languages. |
| `id` (stripped) | string | `Card.code` | `id.replace(/_[pr]\d+$/, '')` gives the canonical card code. |
| `pack_id` | string | `CardImageProduct` (via `packs.json`) | Bandai product ID. Different per language — products are matched by their `packs.json` label (`OP-01`…). |
| `block_number` | int \| null | `CardVariantImage.block` | Number printed on the card. Null on Super Parallels (“X”). `Card.block` is derived from it (see §10). |
| `name` | string | `CardTranslation.name` | Localized. |
| `rarity` | string | `Card.rarity` (via `RARITY_MAP`) | See mapping below. Drives `CardVariant.isPromo` too. |
| `category` | string | `Card.category` (via `CARD_CATEGORY_MAP`) | `"Leader"`/`"Character"`/`"Event"`/`"Stage"`/`"Don"`. |
| `img_full_url` | string | `CardVariantImage.sourceUrl` + triggers a **download into our own storage** (see §7 below) | Absolute URL on Bandai's CDN. Localized (different domain per language). **Never served directly to clients** — see "Image self-hosting" decision. |
| `img_url` | string | (ignored) | Relative path, we use `img_full_url`. |
| `colors` | string[] | `Card.colors` (via `COLOR_MAP`) | 1 or 2 colors. |
| `cost` | int \| null | `Card.cost` OR `Card.life` | **For Leaders, `cost` actually contains the life value.** Branch on `category`. |
| `attributes` | string[] | `Card.attributes` (via `ATTRIBUTE_MAP`) | Array — usually 1 element, sometimes 0 (Events/Stages/Don). |
| `power` | int \| null | `Card.power` | |
| `counter` | int \| null | `Card.counterAmount` | |
| `types` | string[] | `Type` rows + `TypeTranslation` + `CardType` join | **Localized** — slug only in EN (Pass 1). Match by position across languages. |
| `effect` | string \| null | `CardTranslation.effect` | Localized main rules text. |
| `trigger` | string \| null | `CardTranslation.triggerEffect` | Localized `[Trigger]` text. |

### Rarity mapping

| Source label | Enum |
|---|---|
| `Common` | `C` |
| `Uncommon` | `UC` |
| `Rare` | `R` |
| `SuperRare` | `SR` |
| `SecretRare` | `SEC` |
| `Leader` | `L` |
| `Special` | `SP` |
| `TreasureRare` | `TR` |
| `Promo` | `P` |

`CardVariant.isPromo` is derived: `rarity === 'Promo'`.

### Quirks to be aware of

1. **Leader life lives in `cost`.** Bandai reuses the same JSON field for both concepts. Branch on `category === 'Leader'` in the parser.
2. **Rarity `"Leader"` is a thing.** For Leader cards, the source rarity is `"Leader"` (not the actual print rarity). We map it to `Rarity.L`.
3. **`name` casing varies between languages.** EN: `"Edward.Newgate"` (with dots). FR: `"Edward Newgate"`. Store as-is per translation — no normalization.
4. **`types[]` order is preserved across languages.** So EN `["The Four Emperors", "Whitebeard Pirates"]` and FR `["Quatre Empereurs", "Équipage de Barbe Blanche"]` line up by index. The EN pass persists this position into `CardType.order`, so non-EN passes can resolve the right `Type` by index — even when re-ingested in a later, separate run.
5. **Newer cards exist in EN but not FR yet.** Typical lag is ~6 months. Pass 2 silently skips cards not yet released in the secondary language.

---

## 4. Pack vs set

punk-records organizes files by **pack** (Bandai product, numeric `pack_id`). Our schema organizes by **set** (TCG canonical, e.g. `OP01`, `ST15`) derived from the card code prefix.

- A pack can contain cards from multiple sets (a starter "Best-Of" pack often reprints OP cards).
- The same set can be sold in multiple packs (regular release + reprint).
- **Packs are stored as `Product`.** `packs.ts` reads `<lang>/packs.json` (an object keyed by `pack_id`) and codes each product by its Bandai label (`OP-01`, `ST-10`, `OP14-EB04`). The two unlabelled packs are coded `OTHER` (`pack_id` ending in `801`) and `PROMO` (`901`). `CardImageProduct` links the image of a variant in a language to every product of that edition that contains it: the French and English editions do not always number alternate arts the same way.
- **Reading new data from the source** means bumping `INGESTION_SOURCE` in `upsert.ts`, so the next run processes the whole catalog again.

---

## 5. `isStarter` derivation

Current rule: `setCode.startsWith('ST')`.

This works correctly for the vast majority of cases because Bandai renumbers cards when reissuing them in starter decks (a card from OP01 reprinted in a starter gets a new `ST15-XXX` code). The rule fails only if Bandai redistributes a card with its original OP code inside a starter product — rare but possible for recent "Best-Of" starters.

**Refinement path** (not implemented yet): read `english/packs.json`, find packs whose `name` contains `"Starter"`, and mark all their `card_ids` as `isStarter = true`. This requires a second pass after the catalog is loaded.

---

## 6. Ingestion pipeline (code layout)

All code lives in `apps/api/src/ingestion/punk-records/`. Invoked via `npm run ingest:punk` from `apps/api`.

| File | Role |
|---|---|
| `run.ts` | Entrypoint. Reads the arguments and opens the database. |
| `ingest.ts` | Orchestrates the flow (sync repo → diff vs last run → Pass 1 EN → Pass 2 FR → record `IngestionRun`). No business logic. |
| `repo.ts` | Git operations: `clone --depth 50`, `pull`, `diff --name-only` to identify changed files. |
| `parser.ts` | Reads a JSON file and produces a `NormalizedCard`. Isolates **all** knowledge of the punk-records format. |
| `types.ts` | TypeScript types reflecting the punk-records JSON shape. |
| `upsert.ts` | Writes `NormalizedCard` to the DB (Card, CardTranslation, CardVariant, CardVariantImage, Type, TypeTranslation, CardType). Receives the `PrismaClient` opened by `run.ts`. |
| `logger.ts` | Structured JSON logs to stdout (one line = one event, machine-parseable for Cloud Logging). |

Incremental state: `IngestionRun.commitSha` of the latest `success` row tells the next run what diff to compute. First run = full catalog. Subsequent runs = only files changed in the source repo since. `--force` ignores the state and reads the full catalog again, which downloads the missing images (lost volume, failed downloads: these do not mark the run as failed).

---

## 7. Image storage (self-hosting)

**Shipped 2026-05-25.** We download every card image during ingestion and serve it from our own origin. Bandai URLs are never exposed to clients.

**Why**: Bandai's image responses include `Cross-Origin-Resource-Policy: same-site`, so browsers refuse to render them when embedded from another domain (200 HTTP but broken `<img>`). Beyond the immediate blocker, depending on a third-party CDN we don't control is fragile (URL changes, rate limits, uptime).

### Schema (`CardVariantImage`)

- `sourceUrl: String` — Bandai's absolute URL (with cache-buster `?251017`). Kept for traceability and eventual re-download.
- `storageKey: String` — internal relative key, e.g. `en/OP02-001_p1.png`. Convention: `<langCode>/<variantCode>.png`.
- The served URL is **computed at read time** in `cards/internal/card-mapper.ts` as `${process.env.IMAGE_BASE_URL}/${storageKey}` — never stored. Swapping storage backend or CDN domain = change one env var, zero data migration.

### Downloader (`images.ts`)

A single exported function:

```ts
downloadImage(url: string, storageKey: string, storageRoot: string): Promise<'downloaded' | 'skipped'>
```

- No Prisma import, no business logic — just HTTP + filesystem.
- **Idempotent** via `fs.access(target)`: if the file exists locally, skip (returns `'skipped'`). v1 does NOT compare cache-busters — to force re-download, delete the local file and run `npm run ingest:punk -- --force` (§6). Good enough since Bandai rarely re-uploads.
- Streams the response via `Readable.fromWeb(res.body) → pipeline() → createWriteStream(target)`. Throws on non-2xx or missing body.
- Writes to `<target>.part`, then renames: a cut download never counts as "already there".

### Wiring in `ingest.ts`

After `upsertCard` returns (transaction committed), a serial loop downloads each variant's image:

```ts
try {
  for (const v of card.variants) {
    await downloadImage(v.sourceUrl, v.storageKey, process.env.IMAGE_STORAGE_PATH!);
  }
} catch (error) {
  log.error({ event: 'image_download_failed', code: card.code, error: String(error) });
}
```

- Wrapped in its **own** `try/catch` so a network error doesn't increment `summary.errors` — the catalog row is fine, only the image failed.
- **Serial, no `p-limit`.** Ingestion runs rarely; complexity not worth it.

### Serving

- **Dev**: `@nestjs/serve-static` mounted in `app.module.ts` with `rootPath: resolve(process.env.IMAGE_STORAGE_PATH!)` + `serveRoot: '/images'`. With `IMAGE_BASE_URL=http://localhost:3000/images`, the front fetches `http://localhost:3000/images/en/OP01-001.png`.
- **Prod**: TBD. The likely path is to extract `downloadImage` behind an `ImageStorage` interface with `LocalDiskStorage` + `S3Storage` (R2 / S3 / GCS / B2) implementations, and point `IMAGE_BASE_URL` at the CDN. **Intentionally not built yet** (YAGNI until a hosting target is picked).

### Env vars

```
IMAGE_STORAGE_PATH=./storage/images        # disk path, resolved to absolute at module load
IMAGE_BASE_URL=http://localhost:3000/images # served URL prefix
```

`apps/api/.gitignore` excludes `/storage/`.

### Cleanup

Orphan images (variant deleted upstream) are **not** auto-pruned. Add `npm run ingest:prune-images` later if disk usage matters.

---

## 8. Useful commands while working on the ingester

```bash
# Inspect a single card file from the repo without cloning:
curl -s https://raw.githubusercontent.com/buhbbl/punk-records/main/english/cards/<pack_id>/<CODE>.json | jq

# List all pack_ids in a language:
gh api repos/buhbbl/punk-records/contents/english/cards --jq '.[].name'

# Find every variant of a given card code across packs:
gh api 'repos/buhbbl/punk-records/git/trees/main?recursive=1' \
  --jq '.tree[] | select(.path | test("english/cards/.*/OP02-001(_p[0-9]+)?\\.json$")) | .path'

# Read total count of cards in English (rough order of magnitude):
gh api 'repos/buhbbl/punk-records/git/trees/main?recursive=1' \
  --jq '[.tree[] | select(.path | test("^english/cards/.*\\.json$"))] | length'
```

---

## 9. When the source changes

punk-records' schema has been stable since launch but is not formally versioned. If a future scrape introduces breaking changes (new field, renamed field, new rarity label):

1. **Crash early.** The strict union types in `types.ts` (e.g. `rarity: "Common" | "Uncommon" | …`) will flag unknown values at TypeScript compile time *only after* the type definition is updated. At runtime, an unknown rarity becomes `undefined` after `RARITY_MAP[card.rarity]` — currently silently bad. TODO: add a runtime guard that throws on unknown enum lookup, so the issue surfaces immediately during a seed.
2. **Update only `parser.ts` and `types.ts`.** No other file should need touching — the rest of the codebase consumes `NormalizedCard`, which is our internal contract.
3. **Bump the `IngestionRun.source` string** if the source repo itself changes (e.g. fork or replacement). Old runs with the previous source remain in the audit log; the diff-incremental logic keys on `(source, status)`.

---

## 10. Official rule pages (`ingestion/official/`)

`ingest.ts` ends every run with `syncLegality`, whether or not punk-records changed.

| Page | Section read | Stored as |
|---|---|---|
| [/rules/restriction/](https://en.onepiece-cardgame.com/rules/restriction/) | “Cards with Active Restrictions” only | `FormatLegality` `Banned` (Standard and Extra), `CardBanPair` |
| [/news/blockicon-card.html](https://en.onepiece-cardgame.com/news/blockicon-card.html) | “Generally Permitted” | `FormatLegality` `Legal` (Standard) |
| same | “Eligible for Use Under Block Number ④” | `Card.eligibleBlock`, ignored from 1 April 2029 |

`Card.block` is then recomputed: the highest of its images' blocks and `eligibleBlock`. The Standard window moves every 1 April (`cards/internal/standard-blocks.ts`, [rule](https://en.onepiece-cardgame.com/topics/013.php)).

A page whose structure is no longer recognised changes nothing: the previous data stays, `legality_page_failed` is logged and the run exits with code 1. The “Restricted Cards” category (currently empty) is not read.
