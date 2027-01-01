// ─────────────────────────────────────────────────────────────────────────────
// Ce fichier ORCHESTRE. Pas de logique métier ici — uniquement le flow :
//   1. sync repo
//   2. lire l'état précédent (DB)
//   3. lister les fichiers à traiter
//   4. itérer EN (pass 1), puis FR (pass 2)
//   5. logger un IngestionRun
//   6. dans tous les cas, lire les pages de règles officielles (../official/)
// ─────────────────────────────────────────────────────────────────────────────

import type { PrismaClient } from '../../generated/prisma/client.js';

import { log } from './logger.js';
import { syncRepo, listChangedCardFiles, packsFilePath } from './repo.js';
import { readPacksFile } from './packs.js';
import { parseCardFile } from './parser.js';
import {
  ensureLanguage,
  ensureSet,
  upsertCard,
  upsertProducts,
  recordRun,
  INGESTION_SOURCE,
  getLastSuccessfulSha,
  IngestionRunSummary,
} from './upsert.js';
import { LANG_TO_FOLDER, SupportedLang } from './types.js';
import { downloadImage } from './images.js';
import { syncLegality } from '../official/sync.js';

const LANGS: SupportedLang[] = ['en', 'fr'];
const LANG_NAMES: Record<SupportedLang, string> = {
  en: 'English',
  fr: 'Français',
};

/**
 * Lève si le run échoue. Vaut `false` quand une page de règles officielles n'a pas pu être lue.
 * `force` relit tout le catalogue, même inchangé : les images absentes sont retéléchargées.
 */
export async function ingest(
  prisma: PrismaClient,
  { force = false }: { force?: boolean } = {},
): Promise<boolean> {
  const startedAt = new Date();
  let legalityOk = true;

  const summary: IngestionRunSummary = {
    source: INGESTION_SOURCE,
    commitSha: '',
    startedAt,
    finishedAt: startedAt,
    filesProcessed: 0,
    cardsUpserted: 0,
    variantsUpserted: 0,
    errors: 0,
    status: 'success',
  };

  try {
    log.info({ event: 'ingest_started' });

    // 1. Sync repo + récupère le SHA actuel
    const headSha = await syncRepo();
    summary.commitSha = headSha;

    // 2. Récupère le SHA du dernier run réussi (peut être null au tout premier run)
    const lastSha = force ? null : await getLastSuccessfulSha(prisma);
    log.info({ event: 'sha_resolved', headSha, lastSha, force });

    // 3. Si rien n'a bougé, les fichiers ne sont pas relus (le `finally` se charge de recordRun)
    if (lastSha === headSha) {
      log.info({ event: 'diff_empty', reason: 'sha_unchanged' });
    } else {
      await ingestCards(prisma, lastSha, summary);
    }
  } catch (err) {
    summary.status = 'failed';
    log.error({ event: 'ingest_failed', error: String(err) });
    throw err;
  } finally {
    summary.finishedAt = new Date();
    await recordRun(prisma, summary).catch((err) =>
      log.error({ event: 'record_run_failed', error: String(err) }),
    );
    // Même sans changement dans punk-records. Son échec ne compte pas dans le run ci-dessus,
    // dont le statut décide des fichiers à relire.
    legalityOk = await syncLegality(prisma).catch((err) => {
      log.error({ event: 'legality_failed', error: String(err) });
      return false;
    });
    log.info({ event: 'ingest_finished', summary });
  }

  return legalityOk;
}

/** Relit les fichiers changés depuis `lastSha` (tous s'il est nul) et télécharge les images absentes. */
async function ingestCards(
  prisma: PrismaClient,
  lastSha: string | null,
  summary: IngestionRunSummary,
): Promise<void> {
  // S'assurer que les Language rows existent
  for (const lang of LANGS) {
    await ensureLanguage(prisma, lang, LANG_NAMES[lang]);
  }

  // Pass 1 : EN (langue primaire — crée les Card, Type, etc.)
  // Pass 2 : FR (n'ajoute QUE les traductions et les images localisées)
  const setIdsByCode = new Map<string, string>();

  const productIdsByPackId = new Map<string, string>();

  for (const lang of LANGS) {
    const folder = LANG_TO_FOLDER[lang];
    const products = await readPacksFile(packsFilePath(folder));
    for (const entry of await upsertProducts(prisma, products, lang)) {
      productIdsByPackId.set(...entry);
    }
    const files = await listChangedCardFiles(folder, lastSha);
    log.info({ event: 'pass_started', lang, fileCount: files.length });

    for (const file of files) {
      try {
        const card = await parseCardFile(file, lang);

        // FK obligatoire : le set doit exister.
        if (!setIdsByCode.has(card.setCode)) {
          const setId = await ensureSet(prisma, card.setCode, card.setCode);
          setIdsByCode.set(card.setCode, setId);
        }

        await upsertCard(
          prisma,
          card,
          setIdsByCode,
          productIdsByPackId,
          /* isPrimaryLanguage */ lang === 'en',
        );

        try {
          for (const v of card.variants) {
            await downloadImage(
              v.sourceUrl,
              v.storageKey,
              process.env.IMAGE_STORAGE_PATH!,
            );
          }
        } catch (error: any) {
          log.error({
            event: 'image_download_failed',
            code: card.code,
            error: String(error),
          });
        }

        summary.filesProcessed++;
        summary.cardsUpserted++;
        summary.variantsUpserted += card.variants.length;
      } catch (err) {
        summary.errors++;
        log.error({ event: 'card_failed', file, error: String(err) });
      }
    }
  }

  summary.status = summary.errors === 0 ? 'success' : 'partial';
}
