import { type DataSource, In } from 'typeorm';
import { CatalogSync } from '#champion/domain/entity/catalog-sync.entity';
import { ChampionSkin } from '#champion/domain/entity/champion-skin.entity';
import { Champion } from '#champion/domain/entity/champion.entity';
import { Item } from '#champion/domain/entity/item.entity';
import { Rune } from '#champion/domain/entity/rune.entity';
import { SummonerSpell } from '#champion/domain/entity/summoner-spell.entity';
import type {
  NewCatalog,
  SaveCatalogTransactionalService,
} from '#champion/domain/service/save-catalog.transactional-service';

export class SaveCatalogTypeOrmTransactionalService implements SaveCatalogTransactionalService {
  constructor(private readonly dataSource: DataSource) {}

  async execute(
    { sync, champions, items, spells, runes }: NewCatalog,
    previousVersion: string | null,
  ): Promise<string | null> {
    return await this.dataSource.transaction(async (manager) => {
      // The whole table, because before the first synchronisation there is no row to lock.
      // Readers are not blocked.
      await manager.query('LOCK TABLE catalog_sync IN EXCLUSIVE MODE');
      const saved = await manager.getRepository(CatalogSync).findOneBy({ id: true });
      if (saved && saved.version !== previousVersion) return saved.version;

      await manager.getRepository(Champion).upsert(champions, ['id']);

      const skins = manager.getRepository(ChampionSkin);
      await skins.delete({ championId: In(champions.map((champion) => champion.id)) });
      await skins.insert(champions.flatMap((champion) => champion.skins));

      const itemRepository = manager.getRepository(Item);
      await itemRepository.updateAll({ available: false });
      await itemRepository.upsert(items, ['id']);

      // Never deleted: old matches still use the ones that are gone.
      await manager.getRepository(SummonerSpell).upsert(spells, ['id']);
      await manager.getRepository(Rune).upsert(runes, ['id']);

      await manager.getRepository(CatalogSync).upsert(sync, ['id']);
      return null;
    });
  }
}
