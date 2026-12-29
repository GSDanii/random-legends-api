import { EntitySchema } from 'typeorm';
import { SummonerSpell } from '#champion/domain/entity/summoner-spell.entity';

export const summonerSpellSchema = new EntitySchema<SummonerSpell>({
  name: 'SummonerSpell',
  target: SummonerSpell,
  tableName: 'summoner_spells',
  columns: {
    id: {
      type: 'integer',
      primary: true,
    },
    name: {
      type: 'text',
    },
    image: {
      type: 'text',
    },
  },
});
