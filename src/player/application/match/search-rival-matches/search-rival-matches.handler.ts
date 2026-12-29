import type {
  MatchView,
  MatchViewBuilder,
} from '#player/application/match/match-view-builder.service';
import type { MatchGetter } from '#player/domain/service/match-getter.service';
import type { MatchHistory } from '#player/domain/service/match-history.service';
import { isOwnerHidden } from '#player/domain/value-object/finished-match.value-object';
import type { QueryHandler } from '#shared/domain/bus/query.handler';
import type { SearchRivalMatchesQuery } from './search-rival-matches.query';

export class SearchRivalMatchesHandler implements QueryHandler<
  SearchRivalMatchesQuery,
  MatchView[]
> {
  constructor(
    private readonly matches: MatchGetter,
    private readonly history: MatchHistory,
    private readonly views: MatchViewBuilder,
  ) {}

  async handle(query: SearchRivalMatchesQuery): Promise<MatchView[]> {
    const { userId, matchId, participantNumber, type, page, pageSize } = query;
    const { player } = await this.matches.getRival(userId, matchId, participantNumber);
    const start = (page - 1) * pageSize;
    const performances = await this.history.getPerformances(player, {
      type,
      start,
      count: pageSize,
    });
    return await this.views.buildMatchViews(
      performances.filter((performance) => !isOwnerHidden(performance)),
    );
  }
}
