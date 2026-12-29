import type {
  MatchView,
  MatchViewBuilder,
} from '#player/application/match/match-view-builder.service';
import type { MatchHistory } from '#player/domain/service/match-history.service';
import type { RiotAccountGetter } from '#player/domain/service/riot-account-getter.service';
import type { QueryHandler } from '#shared/domain/bus/query.handler';
import type { SearchMatchesQuery } from './search-matches.query';

export class SearchMatchesHandler implements QueryHandler<SearchMatchesQuery, MatchView[]> {
  constructor(
    private readonly accounts: RiotAccountGetter,
    private readonly history: MatchHistory,
    private readonly views: MatchViewBuilder,
  ) {}

  async handle({ userId, type, page, pageSize }: SearchMatchesQuery): Promise<MatchView[]> {
    const account = await this.accounts.get(userId);
    const start = (page - 1) * pageSize;
    const performances = await this.history.getPerformances(account, {
      type,
      start,
      count: pageSize,
    });
    return await this.views.buildMatchViews(performances);
  }
}
