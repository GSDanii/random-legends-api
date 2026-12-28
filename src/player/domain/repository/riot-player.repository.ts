import type { PlayedMatch } from '#player/domain/entity/player-match.entity';
import type { RiotAccount } from '#player/domain/entity/riot-account.entity';
import type { MatchType } from '#player/domain/enum/match-type.enum';
import type { RankedQueue } from '#player/domain/enum/ranked-queue.enum';
import type { FinishedMatch } from '#player/domain/value-object/finished-match.value-object';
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

export abstract class RiotPlayerRepository {
  abstract getAccountByRiotId(
    riotId: RiotId,
    platform: RiotPlayer['platform'],
  ): Promise<FoundRiotAccount | null>;
  abstract existsOnPlatform(player: RiotPlayer): Promise<boolean>;
  abstract getLeague(player: RiotPlayer): Promise<LeagueEntry[]>;
  abstract getMatchIds(player: RiotPlayer, criteria: MatchIdCriteria): Promise<string[]>;
  abstract getMatch(player: RiotPlayer, matchId: string): Promise<PlayedMatch | null>;
  // Kept in memory for a while: it carries data of other players, which are never saved.
  abstract getFinishedMatch(
    player: Pick<RiotPlayer, 'platform'>,
    matchId: string,
  ): Promise<FinishedMatch | null>;
}
