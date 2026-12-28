import type {
  MatchView,
  MatchViewBuilder,
} from '#player/application/match/match-view-builder.service';
import { PlayerMatch } from '#player/domain/entity/player-match.entity';
import type { RiotAccount } from '#player/domain/entity/riot-account.entity';
import type { PlayerMatchRepository } from '#player/domain/repository/player-match.repository';
import type { RiotPlayerRepository } from '#player/domain/repository/riot-player.repository';
import type { RiotAccountGetter } from '#player/domain/service/riot-account-getter.service';
import { isCustomGame } from '#player/domain/value-object/finished-match.value-object';
import type { QueryHandler } from '#shared/domain/bus/query.handler';
import type { SearchMatchesQuery } from './search-matches.query';

export class SearchMatchesHandler implements QueryHandler<SearchMatchesQuery, MatchView[]> {
  constructor(
    private readonly accounts: RiotAccountGetter,
    private readonly players: RiotPlayerRepository,
    private readonly matches: PlayerMatchRepository,
    private readonly views: MatchViewBuilder,
  ) {}

  async handle({ userId, type, page, pageSize }: SearchMatchesQuery): Promise<MatchView[]> {
    const account = await this.accounts.get(userId);
    const start = (page - 1) * pageSize;
    const ids = await this.players.getMatchIds(account, { type, start, count: pageSize });
    const saved = await this.matches.getByIds(account, ids);
    const savedById = new Map(saved.map((match) => [match.id, match]));

    const loads = ids.map(async (id) => await (savedById.get(id) ?? this.download(account, id)));
    // All of them finish before a failure is answered, so what was downloaded gets saved.
    await Promise.allSettled(loads);
    const matches = (await Promise.all(loads)).filter((match) => match !== null);

    return await this.views.buildMatchViews(matches);
  }

  private async download(account: RiotAccount, matchId: string): Promise<PlayerMatch | null> {
    const played = await this.players.getMatch(account, matchId);
    if (!played || isCustomGame(played)) return null;
    const match = PlayerMatch.create(account, played);
    await this.matches.save(match);
    return match;
  }
}
