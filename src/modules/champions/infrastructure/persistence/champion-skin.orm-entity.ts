import { EntitySchema } from 'typeorm';

export interface ChampionSkinRecord {
  championId: string;
  num: number;
  name: string;
}

export const championSkinSchema = new EntitySchema<ChampionSkinRecord>({
  name: 'ChampionSkin',
  tableName: 'champion_skins',
  columns: {
    championId: { name: 'champion_id', type: 'text', primary: true },
    num: { type: 'integer', primary: true },
    name: { type: 'text' },
  },
});
