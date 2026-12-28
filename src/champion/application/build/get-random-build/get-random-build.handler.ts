import type { CatalogRepository } from '#champion/domain/repository/catalog.repository';
import type {
  Build,
  RandomBuildGenerator,
} from '#champion/domain/service/random-build-generator.service';
import type { QueryHandler } from '#shared/domain/bus/query.handler';
import { CatalogNotReadyException } from '#shared/domain/exception/champion/catalog-not-ready.exception';
import type { GetRandomBuildQuery } from './get-random-build.query';

export class GetRandomBuildHandler implements QueryHandler<GetRandomBuildQuery, Build> {
  constructor(
    private readonly catalog: CatalogRepository,
    private readonly builds: RandomBuildGenerator,
  ) {}

  async handle({ tag }: GetRandomBuildQuery): Promise<Build> {
    const build = this.builds.generate(await this.catalog.getBuildPool(tag));
    if (!build) throw new CatalogNotReadyException();
    return build;
  }
}
