import type { PlayedMatch } from '#player/domain/entity/player-match.entity';
import type { RiotAccount } from '#player/domain/entity/riot-account.entity';
import type { MatchType } from '#player/domain/enum/match-type.enum';
import type { RankedQueue } from '#player/domain/enum/ranked-queue.enum';
import type { RiotId } from '#player/domain/value-object/riot-id.value-object';

export type RiotPlayer = Pick<RiotAccount, 'puuid' | 'platform'>;

export interface FoundRiotAccount {
  readonly puuid: string;
  readonly gameName?: string | undefined;
  readonly tagLine?: string | undefined;
}

export interface LeagueEntry {
  readonly queue: RankedQueue;
  readonly tier: string;
  /** Null in the tiers without divisions. */
  readonly division: string | null;
  readonly points: number;
  readonly wins: number;
  readonly losses: number;
}

export interface MatchIdCriteria {
  readonly type: MatchType;
  readonly start: number;
  readonly count: number;
}

/** What Riot knows about players. */
export abstract class RiotPlayerRepository {
  abstract findAccount(
    riotId: RiotId,
    platform: RiotPlayer['platform'],
  ): Promise<FoundRiotAccount | null>;
  abstract existsOnPlatform(player: RiotPlayer): Promise<boolean>;
  /** Solo before flex. Empty when unranked. */
  abstract getLeague(player: RiotPlayer): Promise<LeagueEntry[]>;
  /** The most recent first. */
  abstract getMatchIds(player: RiotPlayer, criteria: MatchIdCriteria): Promise<string[]>;
  /** Null when Riot no longer has it or the player is not in it. */
  abstract getMatch(player: RiotPlayer, matchId: string): Promise<PlayedMatch | null>;
}
