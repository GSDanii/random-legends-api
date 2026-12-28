import type { RiotAccount } from '#player/domain/entity/riot-account.entity';

/** How a player did in a finished match. */
export type PlayedMatch = Omit<PlayerMatch, 'userId' | 'puuid'>;

export class PlayerMatch {
  declare readonly userId: string;
  declare readonly puuid: string;
  declare readonly id: string;
  declare readonly championKey: number;
  declare readonly queueId: number;
  /** Null in modes without lanes. */
  declare readonly position: string | null;
  declare readonly win: boolean;
  declare readonly remake: boolean;
  declare readonly kills: number;
  declare readonly deaths: number;
  declare readonly assists: number;
  declare readonly minions: number;
  declare readonly itemIds: readonly number[];
  declare readonly durationSeconds: number;
  declare readonly startedAt: Date;

  private constructor() {}

  static create({ userId, puuid }: RiotAccount, played: PlayedMatch): PlayerMatch {
    return Object.assign(new PlayerMatch(), played, { userId, puuid });
  }
}
