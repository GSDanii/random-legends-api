// Entry point of `catalog:sync`. Exits with a non-zero code when the catalog could not be synced.
import { loadSyncEnv } from './config/env';
import { syncCatalog } from './modules/champions/sync-catalog';
import { runCommand } from './run-command';

runCommand('Catalog sync', async () => {
  const report = await syncCatalog(loadSyncEnv());
  process.stdout.write(
    report.status === 'unchanged'
      ? `Catalog already at version ${report.version}\n`
      : `Catalog synced to version ${report.version}: ${report.champions} champions, ${report.items} items\n`,
  );
});
