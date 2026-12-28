import type { QueryHandler } from '../../../../building-blocks/application/query-handler';
import type { AppError } from '../../../../building-blocks/domain/app-error';
import { err, ok, type Result } from '../../../../building-blocks/domain/result';
import type { ChampionTag } from '../../domain/champion';
import { catalogNotReady } from '../../domain/errors';
import { type Build, randomBuild } from '../../domain/random-build';
import type { RandomSource } from '../../domain/random-source';
import type { BuildItem, BuildPoolFinder } from '../ports/build-pool.finder';
import type { ChampionSummary } from '../ports/champion.finder';

export interface GetRandomBuildQuery {
  readonly tag?: ChampionTag | undefined;
}

export type RandomBuild = Build<ChampionSummary, BuildItem>;

export class GetRandomBuildHandler implements QueryHandler<
  GetRandomBuildQuery,
  Result<RandomBuild, AppError>
> {
  constructor(
    private readonly pools: BuildPoolFinder,
    private readonly random: RandomSource,
  ) {}

  async execute({ tag }: GetRandomBuildQuery): Promise<Result<RandomBuild, AppError>> {
    const build = randomBuild(await this.pools.find(tag), this.random);
    return build ? ok(build) : err(catalogNotReady);
  }
}
