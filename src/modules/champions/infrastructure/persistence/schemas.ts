import { catalogSyncSchema } from './catalog-sync.orm-entity';
import { championSchema } from './champion.orm-entity';
import { championSkinSchema } from './champion-skin.orm-entity';
import { itemSchema } from './item.orm-entity';

export const championsSchemas = [championSchema, championSkinSchema, itemSchema, catalogSyncSchema];
