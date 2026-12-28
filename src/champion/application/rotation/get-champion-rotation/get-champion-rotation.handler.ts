import type { ChampionRotationRepository } from '#champion/domain/repository/champion-rotation.repository';
import type { ChampionSummary } from '#champion/domain/repository/champion.repository';
import type { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import type { QueryHandler } from '#shared/domain/bus/query.handler';
import { CatalogNotReadyException } from '#shared/domain/exception/champion/catalog-not-ready.exception';
import type { GetChampionRotationQuery } from './get-champion-rotation.query';

export interface ChampionRotationView {
  readonly champions: ChampionSummary[];
  readonly newPlayerChampions: ChampionSummary[];
}

export class GetChampionRotationHandler implements QueryHandler<
  GetChampionRotationQuery,
  ChampionRotationView
> {
  constructor(
    private readonly rotations: ChampionRotationRepository,
    private readonly catalog: CatalogGetter,
  ) {}

  async handle(): Promise<ChampionRotationView> {
    const rotation = await this.rotations.getCurrent();
    const [champions, newPlayerChampions] = await Promise.all([
      this.catalog.describeByKeys(rotation.championKeys),
      this.catalog.describeByKeys(rotation.newPlayerChampionKeys),
    ]);
    // Not one known champion: the catalog has not been synchronised.
    if (champions.size === 0 && newPlayerChampions.size === 0) throw new CatalogNotReadyException();

    return {
      champions: [...champions.values()],
      newPlayerChampions: [...newPlayerChampions.values()],
    };
  }
}
