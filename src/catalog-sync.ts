// Entry point of `catalog:sync`. Exits with a non-zero code when the catalog could not be synced.
import { loadSyncEnv } from './config/env';
import { syncCatalog } from './modules/champions/sync-catalog';

async function main(): Promise<void> {
  const result = await syncCatalog(loadSyncEnv());
  if (!result.ok) throw new Error(result.error.message);

  const report = result.value;
  process.stdout.write(
    report.status === 'unchanged'
      ? `Catalog already at version ${report.version}\n`
      : `Catalog synced to version ${report.version}: ${report.champions} champions, ${report.items} items\n`,
  );
}

function describe(error: unknown): string {
  // A refused connection can arrive as an AggregateError with an empty message.
  if (error instanceof AggregateError) return error.errors.map(describe).join(', ');
  return error instanceof Error ? error.message || error.name : 'unknown error';
}

main().catch((error: unknown) => {
  process.stderr.write(`Catalog sync failed: ${describe(error)}\n`);
  process.exitCode = 1;
});
