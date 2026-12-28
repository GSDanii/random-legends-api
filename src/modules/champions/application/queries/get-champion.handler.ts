import type { QueryHandler } from '#/building-blocks/application/query-handler';
import { isChampionId } from '#/modules/champions/domain/champion';
import { ChampionNotFoundError } from '#/modules/champions/domain/errors';
import type {
  ChampionDetail,
  ChampionFinder,
} from '#/modules/champions/application/ports/champion.finder';

export interface GetChampionQuery {
  readonly id: string;
}

export class GetChampionHandler implements QueryHandler<GetChampionQuery, ChampionDetail> {
  constructor(private readonly champions: ChampionFinder) {}

  async execute({ id }: GetChampionQuery): Promise<ChampionDetail> {
    const champion = isChampionId(id) ? await this.champions.findById(id) : undefined;
    if (!champion) throw new ChampionNotFoundError();
    return champion;
  }
}
