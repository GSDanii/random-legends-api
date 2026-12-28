import type { ChampionDetail } from '#champion/domain/repository/champion.repository';
import type { ChampionGetter } from '#champion/domain/service/champion-getter.service';
import type { QueryHandler } from '#shared/domain/bus/query.handler';
import type { GetChampionQuery } from './get-champion.query';

export class GetChampionHandler implements QueryHandler<GetChampionQuery, ChampionDetail> {
  constructor(private readonly champions: ChampionGetter) {}

  async handle({ id }: GetChampionQuery): Promise<ChampionDetail> {
    return await this.champions.get(id);
  }
}
