import { EntitySchema } from 'typeorm';
import type { Champion } from '#/modules/champions/domain/champion';

export type ChampionRecord = Omit<Champion, 'skins'>;

export const championSchema = new EntitySchema<ChampionRecord>({
  name: 'Champion',
  tableName: 'champions',
  columns: {
    id: { type: 'text', primary: true },
    riotKey: { name: 'riot_key', type: 'integer' },
    name: { type: 'text' },
    title: { type: 'text' },
    lore: { type: 'text' },
    resource: { type: 'text' },
    difficulty: { type: 'smallint' },
    tags: { type: 'text', array: true },
    allyTips: { name: 'ally_tips', type: 'text', array: true },
    enemyTips: { name: 'enemy_tips', type: 'text', array: true },
    stats: { type: 'jsonb' },
  },
});
