import { type DynamicModule, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PersistenceModule } from '#/building-blocks/infrastructure/persistence.module';
import { TypeOrmUnitOfWork } from '#/building-blocks/infrastructure/typeorm-unit-of-work';
import type { Env } from '#/config/env';
import { SystemClock } from '#/building-blocks/infrastructure/system-clock';
import { CATALOG_DIRECTORY } from './application/contracts/catalog-directory';
import { AddFavouriteHandler } from './application/commands/add-favourite.handler';
import { RemoveFavouriteHandler } from './application/commands/remove-favourite.handler';
import { GetRandomBuildHandler } from './application/queries/get-random-build.handler';
import { ListFavouritesHandler } from './application/queries/list-favourites.handler';
import { GetChampionHandler } from './application/queries/get-champion.handler';
import { ListChampionsHandler } from './application/queries/list-champions.handler';
import { AddFavouriteController } from './http/controllers/add-favourite.controller';
import { GetRandomBuildController } from './http/controllers/get-random-build.controller';
import { ListFavouritesController } from './http/controllers/list-favourites.controller';
import { RemoveFavouriteController } from './http/controllers/remove-favourite.controller';
import { GetChampionController } from './http/controllers/get-champion.controller';
import { ListChampionsController } from './http/controllers/list-champions.controller';
import { DataDragonUrls } from './infrastructure/data-dragon/data-dragon-urls';
import { championsSchemas } from './infrastructure/persistence/schemas';
import { TypeOrmBuildPoolFinder } from './infrastructure/persistence/typeorm-build-pool.finder';
import { TypeOrmCatalogDirectory } from './infrastructure/persistence/typeorm-catalog-directory';
import { TypeOrmChampionFinder } from './infrastructure/persistence/typeorm-champion.finder';
import { TypeOrmFavouriteFinder } from './infrastructure/persistence/typeorm-favourite.finder';
import { TypeOrmFavouriteRepository } from './infrastructure/persistence/typeorm-favourite.repository';
import { CryptoRandomSource } from './infrastructure/random/crypto-random-source';

@Module({})
export class ChampionsModule {
  static register(env: Env): DynamicModule {
    const urls = new DataDragonUrls(env.DATA_DRAGON_URL);
    return {
      module: ChampionsModule,
      imports: [PersistenceModule, TypeOrmModule.forFeature(championsSchemas)],
      controllers: [
        ListChampionsController,
        GetChampionController,
        GetRandomBuildController,
        ListFavouritesController,
        AddFavouriteController,
        RemoveFavouriteController,
      ],
      exports: [CATALOG_DIRECTORY],
      providers: [
        {
          provide: CATALOG_DIRECTORY,
          inject: [TypeOrmUnitOfWork],
          useFactory: (unitOfWork: TypeOrmUnitOfWork) =>
            new TypeOrmCatalogDirectory(unitOfWork, urls),
        },
        {
          provide: TypeOrmChampionFinder,
          inject: [TypeOrmUnitOfWork],
          useFactory: (unitOfWork: TypeOrmUnitOfWork) =>
            new TypeOrmChampionFinder(unitOfWork, urls),
        },
        {
          provide: TypeOrmBuildPoolFinder,
          inject: [TypeOrmUnitOfWork],
          useFactory: (unitOfWork: TypeOrmUnitOfWork) =>
            new TypeOrmBuildPoolFinder(unitOfWork, urls),
        },
        {
          provide: TypeOrmFavouriteFinder,
          inject: [TypeOrmUnitOfWork],
          useFactory: (unitOfWork: TypeOrmUnitOfWork) =>
            new TypeOrmFavouriteFinder(unitOfWork, urls),
        },
        {
          provide: TypeOrmFavouriteRepository,
          inject: [TypeOrmUnitOfWork],
          useFactory: (unitOfWork: TypeOrmUnitOfWork) => new TypeOrmFavouriteRepository(unitOfWork),
        },
        { provide: CryptoRandomSource, useFactory: () => new CryptoRandomSource() },
        {
          provide: GetRandomBuildHandler,
          inject: [TypeOrmBuildPoolFinder, CryptoRandomSource],
          useFactory: (...deps: ConstructorParameters<typeof GetRandomBuildHandler>) =>
            new GetRandomBuildHandler(...deps),
        },
        {
          provide: ListFavouritesHandler,
          inject: [TypeOrmFavouriteFinder],
          useFactory: (...deps: ConstructorParameters<typeof ListFavouritesHandler>) =>
            new ListFavouritesHandler(...deps),
        },
        {
          provide: AddFavouriteHandler,
          inject: [TypeOrmFavouriteRepository, SystemClock],
          useFactory: (...deps: ConstructorParameters<typeof AddFavouriteHandler>) =>
            new AddFavouriteHandler(...deps),
        },
        {
          provide: RemoveFavouriteHandler,
          inject: [TypeOrmFavouriteRepository],
          useFactory: (...deps: ConstructorParameters<typeof RemoveFavouriteHandler>) =>
            new RemoveFavouriteHandler(...deps),
        },
        {
          provide: ListChampionsHandler,
          inject: [TypeOrmChampionFinder],
          useFactory: (...deps: ConstructorParameters<typeof ListChampionsHandler>) =>
            new ListChampionsHandler(...deps),
        },
        {
          provide: GetChampionHandler,
          inject: [TypeOrmChampionFinder],
          useFactory: (...deps: ConstructorParameters<typeof GetChampionHandler>) =>
            new GetChampionHandler(...deps),
        },
      ],
    };
  }
}
