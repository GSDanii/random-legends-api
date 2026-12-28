import type { QueryHandler } from '#/building-blocks/application/query-handler';
import type { ChampionTag } from '#/modules/champions/domain/champion';
import { CatalogNotReadyError } from '#/modules/champions/domain/errors';
import { type Build, randomBuild } from '#/modules/champions/domain/random-build';
import type { RandomSource } from '#/modules/champions/domain/random-source';
import type {
  BuildItem,
  BuildPoolFinder,
} from '#/modules/champions/application/ports/build-pool.finder';
import type { ChampionSummary } from '#/modules/champions/application/ports/champion.finder';

export interface GetRandomBuildQuery {
  readonly tag?: ChampionTag | undefined;
}

export type RandomBuild = Build<ChampionSummary, BuildItem>;

export class GetRandomBuildHandler implements QueryHandler<GetRandomBuildQuery, RandomBuild> {
  constructor(
    private readonly pools: BuildPoolFinder,
    private readonly random: RandomSource,
  ) {}

  async execute({ tag }: GetRandomBuildQuery): Promise<RandomBuild> {
    const build = randomBuild(await this.pools.find(tag), this.random);
    if (!build) throw new CatalogNotReadyError();
    return build;
  }
}
