import type {
  MatchView,
  MatchViewBuilder,
} from '#player/application/match/match-view-builder.service';
import type { RiotPlayerRepository } from '#player/domain/repository/riot-player.repository';
import type { MatchGetter } from '#player/domain/service/match-getter.service';
import { isCustomGame } from '#player/domain/value-object/finished-match.value-object';
import type { QueryHandler } from '#shared/domain/bus/query.handler';
import type { SearchRivalMatchesQuery } from './search-rival-matches.query';

export class SearchRivalMatchesHandler implements QueryHandler<
  SearchRivalMatchesQuery,
  MatchView[]
> {
  constructor(
    private readonly matches: MatchGetter,
    private readonly players: RiotPlayerRepository,
    private readonly views: MatchViewBuilder,
  ) {}

  async handle(query: SearchRivalMatchesQuery): Promise<MatchView[]> {
    const { userId, matchId, participantNumber, type, page, pageSize } = query;
    const { player } = await this.matches.getRival(userId, matchId, participantNumber);
    const start = (page - 1) * pageSize;
    const ids = await this.players.getMatchIds(player, { type, start, count: pageSize });
    const found = await Promise.all(
      ids.map(async (id) => await this.players.getFinishedMatch(player, id)),
    );

    const played = found
      .filter((match) => match !== null)
      .filter((match) => !isCustomGame(match))
      .map((match) => match.getPlayedBy(player.puuid))
      .filter((match) => match !== null);
    return await this.views.buildMatchViews(played);
  }
}
