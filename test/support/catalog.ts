import { AppError } from '#/building-blocks/domain/app-error';
import type { SyncEnv } from '#/config/env';
import { syncCatalog } from '#/modules/champions/sync-catalog';

/** The synchronisation as a value, so an expected failure can be asserted like a success. */
export async function syncOutcome(env: SyncEnv) {
  try {
    return { ok: true as const, value: await syncCatalog(env) };
  } catch (error) {
    if (!(error instanceof AppError)) throw error;
    return { ok: false as const, error };
  }
}
