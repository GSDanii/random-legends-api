import type { QueryHandler } from '#/building-blocks/application/query-handler';
import type {
  ChampionFilter,
  ChampionFinder,
  ChampionPage,
} from '#/modules/champions/application/ports/champion.finder';

export class ListChampionsHandler implements QueryHandler<ChampionFilter, ChampionPage> {
  constructor(private readonly champions: ChampionFinder) {}

  execute(filter: ChampionFilter): Promise<ChampionPage> {
    return this.champions.list(filter);
  }
}
