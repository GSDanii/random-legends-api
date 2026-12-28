import { z } from 'zod';
import type { AppError } from '../../../../building-blocks/domain/app-error';
import { err, ok, type Result } from '../../../../building-blocks/domain/result';
import type { CatalogSource, PublishedCatalog } from '../../application/ports/catalog-source';
import { catalogSourceUnavailable } from '../../domain/errors';
import { championsFileSchema, itemsFileSchema, versionsSchema } from './data-dragon.schemas';
import type { DataDragonUrls } from './data-dragon-urls';

const TIMEOUT_MS = 15_000;
const SUMMONERS_RIFT_MAP = '11';

export class DataDragonCatalogSource implements CatalogSource {
  constructor(private readonly urls: DataDragonUrls) {}

  async latestVersion(): Promise<Result<string, AppError>> {
    const versions = await this.fetchJson(this.urls.versions(), versionsSchema);
    return versions.ok ? ok(versions.value[0]) : versions;
  }

  async download(version: string): Promise<Result<PublishedCatalog, AppError>> {
    const [champions, items] = await Promise.all([
      this.fetchJson(this.urls.data(version, 'championFull.json'), championsFileSchema),
      this.fetchJson(this.urls.data(version, 'item.json'), itemsFileSchema),
    ]);
    if (!champions.ok) return champions;
    if (!items.ok) return items;

    return ok({
      champions: Object.values(champions.value.data).map((champion) => ({
        id: champion.id,
        riotKey: champion.key,
        name: champion.name,
        title: champion.title,
        lore: champion.lore,
        resource: champion.partype,
        difficulty: champion.info.difficulty,
        tags: champion.tags,
        allyTips: champion.allytips,
        enemyTips: champion.enemytips,
        stats: champion.stats,
        skins: champion.skins
          .filter((skin) => skin.parentSkin === undefined)
          .map(({ num, name }) => ({ num, name })),
      })),
      items: Object.entries(items.value.data).map(([id, item]) => ({
        id: Number(id),
        name: item.name,
        gold: item.gold.total,
        tags: item.tags,
        buildsFrom: item.from,
        buildsInto: item.into,
        onSummonersRift: item.maps[SUMMONERS_RIFT_MAP] === true,
        purchasable: item.gold.purchasable,
        inStore: item.inStore,
        consumable: item.consumed || item.tags.includes('Consumable'),
        restricted: item.requiredChampion !== undefined || item.requiredAlly !== undefined,
      })),
    });
  }

  private async fetchJson<T>(url: string, schema: z.ZodType<T>): Promise<Result<T, AppError>> {
    const failure = (reason: string) => err(catalogSourceUnavailable(`${url} ${reason}`));

    let body: unknown;
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!response.ok) return failure(`answered ${response.status}`);
      body = await response.json();
    } catch (error) {
      return failure(`could not be read (${describe(error)})`);
    }

    const parsed = schema.safeParse(body);
    if (parsed.success) return ok(parsed.data);
    const field = parsed.error.issues[0]?.path.join('.');
    return failure(`has an unexpected format at "${field}"`);
  }
}

// fetch reports the actual network problem in the cause.
function describe(error: unknown): string {
  if (!(error instanceof Error)) return 'unknown error';
  return error.cause instanceof Error ? error.cause.message || error.name : error.message;
}
