import type {
  ChampionPage,
  ChampionRepository,
} from '#champion/domain/repository/champion.repository';
import type { QueryHandler } from '#shared/domain/bus/query.handler';
import type { SearchChampionsQuery } from './search-champions.query';

export class SearchChampionsHandler implements QueryHandler<SearchChampionsQuery, ChampionPage> {
  constructor(private readonly champions: ChampionRepository) {}

  async handle(query: SearchChampionsQuery): Promise<ChampionPage> {
    return await this.champions.matching(query);
  }
}
