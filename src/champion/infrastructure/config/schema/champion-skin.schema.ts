import { EntitySchema } from 'typeorm';
import { ChampionSkin } from '#champion/domain/entity/champion-skin.entity';

export const championSkinSchema = new EntitySchema<ChampionSkin>({
  name: 'ChampionSkin',
  target: ChampionSkin,
  tableName: 'champion_skins',
  columns: {
    championId: {
      name: 'champion_id',
      type: 'text',
      primary: true,
    },
    num: {
      type: 'integer',
      primary: true,
    },
    name: {
      type: 'text',
    },
  },
});
