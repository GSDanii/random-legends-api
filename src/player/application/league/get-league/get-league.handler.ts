import type {
  LeagueEntry,
  RiotPlayerRepository,
} from '#player/domain/repository/riot-player.repository';
import type { RiotAccountGetter } from '#player/domain/service/riot-account-getter.service';
import type { QueryHandler } from '#shared/domain/bus/query.handler';
import type { GetLeagueQuery } from './get-league.query';

export class GetLeagueHandler implements QueryHandler<GetLeagueQuery, LeagueEntry[]> {
  constructor(
    private readonly accounts: RiotAccountGetter,
    private readonly players: RiotPlayerRepository,
  ) {}

  async handle({ userId }: GetLeagueQuery): Promise<LeagueEntry[]> {
    const account = await this.accounts.get(userId);
    return await this.players.getLeague(account);
  }
}
