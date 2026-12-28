import { catalogSyncSchema } from '#champion/infrastructure/config/schema/catalog-sync.schema';
import { championSkinSchema } from '#champion/infrastructure/config/schema/champion-skin.schema';
import { championSchema } from '#champion/infrastructure/config/schema/champion.schema';
import { favouriteChampionSchema } from '#champion/infrastructure/config/schema/favourite-champion.schema';
import { itemSchema } from '#champion/infrastructure/config/schema/item.schema';
import { runeSchema } from '#champion/infrastructure/config/schema/rune.schema';
import { summonerSpellSchema } from '#champion/infrastructure/config/schema/summoner-spell.schema';

export const schemas = [
  championSchema,
  championSkinSchema,
  itemSchema,
  summonerSpellSchema,
  runeSchema,
  catalogSyncSchema,
  favouriteChampionSchema,
];
