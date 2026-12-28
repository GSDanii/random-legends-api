import { syncCatalog } from '#/commands/champion/sync-catalog';
import type { SyncEnv } from '#/config/env';
import { ApplicationException } from '#shared/domain/exception/application.exception';

/** The synchronisation as a value, so an expected failure can be asserted like a success. */
export async function syncOutcome(env: SyncEnv) {
  try {
    return { ok: true as const, value: await syncCatalog(env) };
  } catch (error) {
    if (!(error instanceof ApplicationException)) throw error;
    return { ok: false as const, error };
  }
}
