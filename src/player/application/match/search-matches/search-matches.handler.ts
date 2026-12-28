import type { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import { PlayerMatch } from '#player/domain/entity/player-match.entity';
import type { RiotAccount } from '#player/domain/entity/riot-account.entity';
import type { PlayerMatchRepository } from '#player/domain/repository/player-match.repository';
import type { RiotPlayerRepository } from '#player/domain/repository/riot-player.repository';
import type { RiotAccountGetter } from '#player/domain/service/riot-account-getter.service';
import type { QueryHandler } from '#shared/domain/bus/query.handler';
import type { SearchMatchesQuery } from './search-matches.query';

// Riot forbids showing custom games without the player's permission.
const CUSTOM_QUEUE_ID = 0;

export interface MatchView extends Omit<PlayerMatch, 'userId' | 'puuid' | 'championKey'> {
  readonly champion: {
    readonly id: string;
    readonly name: string;
    readonly imageUrl: string;
  } | null;
}

export class SearchMatchesHandler implements QueryHandler<SearchMatchesQuery, MatchView[]> {
  constructor(
    private readonly accounts: RiotAccountGetter,
    private readonly players: RiotPlayerRepository,
    private readonly matches: PlayerMatchRepository,
    private readonly catalog: CatalogGetter,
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

    const champions = await this.catalog.getChampionsByKeys(
      matches.map((match) => match.championKey),
    );
    return matches.map((match) => {
      const champion = champions.get(match.championKey);
      return {
        id: match.id,
        champion: champion
          ? {
              id: champion.id,
              name: champion.name,
              imageUrl: champion.imageUrl,
            }
          : null,
        queueId: match.queueId,
        position: match.position,
        win: match.win,
        remake: match.remake,
        kills: match.kills,
        deaths: match.deaths,
        assists: match.assists,
        minions: match.minions,
        itemIds: match.itemIds,
        durationSeconds: match.durationSeconds,
        startedAt: match.startedAt,
      };
    });
  }

  private async download(account: RiotAccount, matchId: string): Promise<PlayerMatch | null> {
    const played = await this.players.getMatch(account, matchId);
    if (!played || played.queueId === CUSTOM_QUEUE_ID) return null;
    const match = PlayerMatch.create(account, played);
    await this.matches.save(match);
    return match;
  }
}
