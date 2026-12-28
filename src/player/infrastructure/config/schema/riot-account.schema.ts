import { EntitySchema } from 'typeorm';
import { RiotAccount } from '#player/domain/entity/riot-account.entity';

export const riotAccountSchema = new EntitySchema<RiotAccount>({
  name: 'RiotAccount',
  target: RiotAccount,
  tableName: 'riot_accounts',
  columns: {
    userId: {
      name: 'user_id',
      type: 'uuid',
      primary: true,
    },
    puuid: {
      type: 'text',
    },
    gameName: {
      name: 'game_name',
      type: 'text',
    },
    tagLine: {
      name: 'tag_line',
      type: 'text',
    },
    platform: {
      type: 'text',
    },
    linkedAt: {
      name: 'linked_at',
      type: 'timestamptz',
    },
  },
});
