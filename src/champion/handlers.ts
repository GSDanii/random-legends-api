import type { FactoryProvider } from '@nestjs/common';
import { GetChampionHandler } from '#champion/application/champion/get-champion/get-champion.handler';
import { SearchChampionsHandler } from '#champion/application/champion/search-champions/search-champions.handler';
import { GetChampionRotationHandler } from '#champion/application/rotation/get-champion-rotation/get-champion-rotation.handler';
import { GetRandomBuildHandler } from '#champion/application/build/get-random-build/get-random-build.handler';
import { SearchFavouriteChampionsHandler } from '#champion/application/favourite-champion/search-favourite-champions/search-favourite-champions.handler';
import { AddFavouriteChampionHandler } from '#champion/application/favourite-champion/add-favourite-champion/add-favourite-champion.handler';
import { RemoveFavouriteChampionHandler } from '#champion/application/favourite-champion/remove-favourite-champion/remove-favourite-champion.handler';
import { SyncCatalogHandler } from '#champion/application/catalog/sync-catalog/sync-catalog.handler';
import { CatalogRepository } from '#champion/domain/repository/catalog.repository';
import { ChampionRotationRepository } from '#champion/domain/repository/champion-rotation.repository';
import { ChampionRepository } from '#champion/domain/repository/champion.repository';
import { FavouriteChampionRepository } from '#champion/domain/repository/favourite-champion.repository';
import { PublishedCatalogRepository } from '#champion/domain/repository/published-catalog.repository';
import { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import { ChampionGetter } from '#champion/domain/service/champion-getter.service';
import { RandomBuildGenerator } from '#champion/domain/service/random-build-generator.service';
import { SaveCatalogTransactionalService } from '#champion/domain/service/save-catalog.transactional-service';

export const handlers: FactoryProvider[] = [
  {
    provide: GetChampionHandler,
    inject: [ChampionGetter],
    useFactory: (...deps: ConstructorParameters<typeof GetChampionHandler>) =>
      new GetChampionHandler(...deps),
  },
  {
    provide: SearchChampionsHandler,
    inject: [ChampionRepository],
    useFactory: (...deps: ConstructorParameters<typeof SearchChampionsHandler>) =>
      new SearchChampionsHandler(...deps),
  },
  {
    provide: GetRandomBuildHandler,
    inject: [CatalogRepository, RandomBuildGenerator],
    useFactory: (...deps: ConstructorParameters<typeof GetRandomBuildHandler>) =>
      new GetRandomBuildHandler(...deps),
  },
  {
    provide: SearchFavouriteChampionsHandler,
    inject: [FavouriteChampionRepository],
    useFactory: (...deps: ConstructorParameters<typeof SearchFavouriteChampionsHandler>) =>
      new SearchFavouriteChampionsHandler(...deps),
  },
  {
    provide: AddFavouriteChampionHandler,
    inject: [ChampionRepository, FavouriteChampionRepository],
    useFactory: (...deps: ConstructorParameters<typeof AddFavouriteChampionHandler>) =>
      new AddFavouriteChampionHandler(...deps),
  },
  {
    provide: RemoveFavouriteChampionHandler,
    inject: [FavouriteChampionRepository],
    useFactory: (...deps: ConstructorParameters<typeof RemoveFavouriteChampionHandler>) =>
      new RemoveFavouriteChampionHandler(...deps),
  },
  {
    provide: GetChampionRotationHandler,
    inject: [ChampionRotationRepository, CatalogGetter],
    useFactory: (...deps: ConstructorParameters<typeof GetChampionRotationHandler>) =>
      new GetChampionRotationHandler(...deps),
  },
  {
    provide: SyncCatalogHandler,
    inject: [PublishedCatalogRepository, CatalogRepository, SaveCatalogTransactionalService],
    useFactory: (...deps: ConstructorParameters<typeof SyncCatalogHandler>) =>
      new SyncCatalogHandler(...deps),
  },
];
