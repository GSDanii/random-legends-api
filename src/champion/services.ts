import type { Provider } from '@nestjs/common';
import { getDataSourceToken } from '@nestjs/typeorm';
import { CatalogRepository } from '#champion/domain/repository/catalog.repository';
import { ChampionRepository } from '#champion/domain/repository/champion.repository';
import { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import { ChampionGetter } from '#champion/domain/service/champion-getter.service';
import { RandomBuildGenerator } from '#champion/domain/service/random-build-generator.service';
import { RandomNumberGenerator } from '#champion/domain/service/random-number-generator.service';
import { SaveCatalogTransactionalService } from '#champion/domain/service/save-catalog.transactional-service';
import { CryptoRandomNumberGenerator } from '#champion/infrastructure/service/crypto-random-number-generator.service';
import { SaveCatalogTypeOrmTransactionalService } from '#champion/infrastructure/service/save-catalog.typeorm-transactional-service';

export const services: Provider[] = [
  {
    provide: CatalogGetter,
    inject: [CatalogRepository],
    useFactory: (...deps: ConstructorParameters<typeof CatalogGetter>) =>
      new CatalogGetter(...deps),
  },
  {
    provide: ChampionGetter,
    inject: [ChampionRepository],
    useFactory: (...deps: ConstructorParameters<typeof ChampionGetter>) =>
      new ChampionGetter(...deps),
  },
  {
    provide: RandomNumberGenerator,
    useFactory: () => new CryptoRandomNumberGenerator(),
  },
  {
    provide: RandomBuildGenerator,
    inject: [RandomNumberGenerator],
    useFactory: (...deps: ConstructorParameters<typeof RandomBuildGenerator>) =>
      new RandomBuildGenerator(...deps),
  },
  {
    provide: SaveCatalogTransactionalService,
    inject: [getDataSourceToken()],
    useFactory: (...deps: ConstructorParameters<typeof SaveCatalogTypeOrmTransactionalService>) =>
      new SaveCatalogTypeOrmTransactionalService(...deps),
  },
];
