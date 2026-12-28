import { catalogSyncSchema } from '#champion/infrastructure/config/schema/catalog-sync.schema';
import { championSkinSchema } from '#champion/infrastructure/config/schema/champion-skin.schema';
import { championSchema } from '#champion/infrastructure/config/schema/champion.schema';
import { favouriteChampionSchema } from '#champion/infrastructure/config/schema/favourite-champion.schema';
import { itemSchema } from '#champion/infrastructure/config/schema/item.schema';

export const schemas = [
  championSchema,
  championSkinSchema,
  itemSchema,
  catalogSyncSchema,
  favouriteChampionSchema,
];
