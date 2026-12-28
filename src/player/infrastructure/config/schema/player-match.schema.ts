import { EntitySchema } from 'typeorm';
import { PlayerMatch } from '#player/domain/entity/player-match.entity';

export const playerMatchSchema = new EntitySchema<PlayerMatch>({
  name: 'PlayerMatch',
  target: PlayerMatch,
  tableName: 'player_matches',
  columns: {
    userId: {
      name: 'user_id',
      type: 'uuid',
      primary: true,
    },
    id: {
      name: 'match_id',
      type: 'text',
      primary: true,
    },
    puuid: {
      type: 'text',
    },
    championKey: {
      name: 'champion_key',
      type: 'integer',
    },
    queueId: {
      name: 'queue_id',
      type: 'integer',
    },
    position: {
      type: 'text',
      nullable: true,
    },
    win: {
      type: 'boolean',
    },
    remake: {
      type: 'boolean',
    },
    kills: {
      type: 'integer',
    },
    deaths: {
      type: 'integer',
    },
    assists: {
      type: 'integer',
    },
    minions: {
      type: 'integer',
    },
    itemIds: {
      name: 'item_ids',
      type: 'integer',
      array: true,
    },
    durationSeconds: {
      name: 'duration_seconds',
      type: 'integer',
    },
    startedAt: {
      name: 'started_at',
      type: 'timestamptz',
    },
  },
});
