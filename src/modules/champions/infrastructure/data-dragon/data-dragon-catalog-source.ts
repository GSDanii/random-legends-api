import { z } from 'zod';
import type {
  CatalogSource,
  PublishedCatalog,
} from '#/modules/champions/application/ports/catalog-source';
import { CatalogSourceUnavailableError } from '#/modules/champions/domain/errors';
import { championsFileSchema, itemsFileSchema, versionsSchema } from './data-dragon.schemas';
import type { DataDragonUrls } from './data-dragon-urls';

const TIMEOUT_MS = 15_000;
const SUMMONERS_RIFT_MAP = '11';

export class DataDragonCatalogSource implements CatalogSource {
  constructor(private readonly urls: DataDragonUrls) {}

  async latestVersion(): Promise<string> {
    const [latest] = await this.fetchJson(this.urls.versions(), versionsSchema);
    return latest;
  }

  async download(version: string): Promise<PublishedCatalog> {
    const [champions, items] = await Promise.all([
      this.fetchJson(this.urls.data(version, 'championFull.json'), championsFileSchema),
      this.fetchJson(this.urls.data(version, 'item.json'), itemsFileSchema),
    ]);

    return {
      champions: Object.values(champions.data).map((champion) => ({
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
      items: Object.entries(items.data).map(([id, item]) => ({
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
    };
  }

  private async fetchJson<T>(url: string, schema: z.ZodType<T>): Promise<T> {
    const failure = (reason: string) => new CatalogSourceUnavailableError(`${url} ${reason}`);

    let response: Response;
    let body: unknown;
    try {
      response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (response.ok) body = await response.json();
    } catch (error) {
      throw failure(`could not be read (${describe(error)})`);
    }
    if (!response.ok) throw failure(`answered ${response.status}`);

    const parsed = schema.safeParse(body);
    if (parsed.success) return parsed.data;
    const field = parsed.error.issues[0]?.path.join('.');
    throw failure(`has an unexpected format at "${field}"`);
  }
}

// fetch reports the actual network problem in the cause.
function describe(error: unknown): string {
  if (!(error instanceof Error)) return 'unknown error';
  return error.cause instanceof Error ? error.cause.message || error.name : error.message;
}
