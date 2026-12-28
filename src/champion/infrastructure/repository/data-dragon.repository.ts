import { ChampionSkin } from '#champion/domain/entity/champion-skin.entity';
import { Champion } from '#champion/domain/entity/champion.entity';
import { Rune } from '#champion/domain/entity/rune.entity';
import { SummonerSpell } from '#champion/domain/entity/summoner-spell.entity';
import type {
  PublishedCatalog,
  PublishedCatalogRepository,
} from '#champion/domain/repository/published-catalog.repository';
import {
  championsFileSchema,
  itemsFileSchema,
  runeStylesFileSchema,
  spellsFileSchema,
  versionsSchema,
} from '#champion/infrastructure/config/validation-schema/data-dragon.schema';
import type { DataDragonWrapper } from '#shared/infrastructure/wrapper/data-dragon-wrapper';

const SUMMONERS_RIFT_MAP = '11';

const dataPath = (
  version: string,
  file: 'championFull.json' | 'item.json' | 'summoner.json' | 'runesReforged.json',
) => `/cdn/${version}/data/en_US/${file}`;

export class DataDragonRepository implements PublishedCatalogRepository {
  constructor(private readonly dataDragon: DataDragonWrapper) {}

  async getLatestVersion(): Promise<string> {
    const [latest] = await this.dataDragon.get('/api/versions.json', versionsSchema);
    return latest;
  }

  async getCatalog(version: string): Promise<PublishedCatalog> {
    const [champions, items, spells, runeStyles] = await Promise.all([
      this.dataDragon.get(dataPath(version, 'championFull.json'), championsFileSchema),
      this.dataDragon.get(dataPath(version, 'item.json'), itemsFileSchema),
      this.dataDragon.get(dataPath(version, 'summoner.json'), spellsFileSchema),
      this.dataDragon.get(dataPath(version, 'runesReforged.json'), runeStylesFileSchema),
    ]);

    return {
      champions: Object.values(champions.data).map((champion) =>
        Champion.create({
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
            .map(({ num, name }) => ChampionSkin.create(champion.id, num, name)),
        }),
      ),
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
      spells: Object.values(spells.data).map((spell) =>
        SummonerSpell.create(spell.key, spell.name, spell.image.full),
      ),
      // The styles go along with their runes: their ids do not collide.
      runes: runeStyles
        .flatMap((style) => [style, ...style.slots.flatMap((slot) => slot.runes)])
        .map(({ id, name, icon }) => Rune.create(id, name, icon)),
    };
  }
}
