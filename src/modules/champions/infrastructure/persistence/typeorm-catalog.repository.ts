import { In } from 'typeorm';
import type { TypeOrmUnitOfWork } from '#/building-blocks/infrastructure/typeorm-unit-of-work';
import type {
  Catalog,
  CatalogRepository,
} from '#/modules/champions/application/ports/catalog.repository';
import { catalogSyncSchema } from './catalog-sync.orm-entity';
import { championSchema } from './champion.orm-entity';
import { championSkinSchema } from './champion-skin.orm-entity';
import { itemSchema } from './item.orm-entity';

export class TypeOrmCatalogRepository implements CatalogRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async syncedVersion(): Promise<string | undefined> {
    const synced = await this.unitOfWork.manager
      .getRepository(catalogSyncSchema)
      .findOneBy({ id: true });
    return synced?.version;
  }

  async lock(): Promise<void> {
    // The whole table, because before the first synchronisation there is no row to lock.
    // Readers are not blocked.
    await this.unitOfWork.manager.query('LOCK TABLE catalog_sync IN EXCLUSIVE MODE');
  }

  async save({ version, syncedAt, champions, items }: Catalog): Promise<void> {
    const { manager } = this.unitOfWork;

    // Skins are not a column here, so TypeORM leaves them out.
    await manager.getRepository(championSchema).upsert(champions, ['id']);

    const skins = manager.getRepository(championSkinSchema);
    await skins.delete({ championId: In(champions.map((champion) => champion.id)) });
    await skins.insert(
      champions.flatMap((champion) =>
        champion.skins.map((skin) => ({ championId: champion.id, ...skin })),
      ),
    );

    const itemRepository = manager.getRepository(itemSchema);
    await itemRepository.updateAll({ available: false });
    await itemRepository.upsert(
      items.map((item) => ({ ...item, available: true })),
      ['id'],
    );

    await manager.getRepository(catalogSyncSchema).upsert({ id: true, version, syncedAt }, ['id']);
  }
}
