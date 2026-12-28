import type { QueryHandler } from '../../../../building-blocks/application/query-handler';
import type { AppError } from '../../../../building-blocks/domain/app-error';
import { err, ok, type Result } from '../../../../building-blocks/domain/result';
import { isChampionId } from '../../domain/champion';
import { championNotFound } from '../../domain/errors';
import type { ChampionDetail, ChampionFinder } from '../ports/champion.finder';

export interface GetChampionQuery {
  readonly id: string;
}

export class GetChampionHandler implements QueryHandler<
  GetChampionQuery,
  Result<ChampionDetail, AppError>
> {
  constructor(private readonly champions: ChampionFinder) {}

  async execute({ id }: GetChampionQuery): Promise<Result<ChampionDetail, AppError>> {
    const champion = isChampionId(id) ? await this.champions.findById(id) : undefined;
    return champion ? ok(champion) : err(championNotFound);
  }
}
