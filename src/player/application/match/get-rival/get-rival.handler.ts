import type {
  LeagueEntry,
  RiotPlayerRepository,
} from '#player/domain/repository/riot-player.repository';
import type { MatchGetter, Rival } from '#player/domain/service/match-getter.service';
import type { QueryHandler } from '#shared/domain/bus/query.handler';
import type { GetRivalQuery } from './get-rival.query';

export interface RivalView extends Pick<Rival, 'riotId'> {
  readonly league: readonly LeagueEntry[];
}

export class GetRivalHandler implements QueryHandler<GetRivalQuery, RivalView> {
  constructor(
    private readonly matches: MatchGetter,
    private readonly players: RiotPlayerRepository,
  ) {}

  async handle({ userId, matchId, participantNumber }: GetRivalQuery): Promise<RivalView> {
    const { player, riotId } = await this.matches.getRival(userId, matchId, participantNumber);
    return {
      riotId,
      league: await this.players.getLeague(player),
    };
  }
}
