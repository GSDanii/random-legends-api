import type { FactoryProvider } from '@nestjs/common';
import { getDataSourceToken } from '@nestjs/typeorm';
import { CatalogRepository } from '#champion/domain/repository/catalog.repository';
import { ChampionRotationRepository } from '#champion/domain/repository/champion-rotation.repository';
import { ChampionRepository } from '#champion/domain/repository/champion.repository';
import { FavouriteChampionRepository } from '#champion/domain/repository/favourite-champion.repository';
import { PublishedCatalogRepository } from '#champion/domain/repository/published-catalog.repository';
import { CatalogPostgresRepository } from '#champion/infrastructure/repository/catalog.postgres-repository';
import { ChampionRotationRiotRepository } from '#champion/infrastructure/repository/champion-rotation.riot-repository';
import { ChampionPostgresRepository } from '#champion/infrastructure/repository/champion.postgres-repository';
import { DataDragonRepository } from '#champion/infrastructure/repository/data-dragon.repository';
import { FavouriteChampionPostgresRepository } from '#champion/infrastructure/repository/favourite-champion.postgres-repository';
import { DataDragonUrls } from '#champion/infrastructure/service/data-dragon-urls.service';
import { DataDragonWrapper } from '#shared/infrastructure/wrapper/data-dragon-wrapper';
import { RiotWrapper } from '#shared/infrastructure/wrapper/riot-wrapper';

export const repositories: FactoryProvider[] = [
  {
    provide: CatalogRepository,
    inject: [getDataSourceToken(), DataDragonUrls],
    useFactory: (...deps: ConstructorParameters<typeof CatalogPostgresRepository>) =>
      new CatalogPostgresRepository(...deps),
  },
  {
    provide: ChampionRepository,
    inject: [getDataSourceToken(), DataDragonUrls],
    useFactory: (...deps: ConstructorParameters<typeof ChampionPostgresRepository>) =>
      new ChampionPostgresRepository(...deps),
  },
  {
    provide: FavouriteChampionRepository,
    inject: [getDataSourceToken(), DataDragonUrls],
    useFactory: (...deps: ConstructorParameters<typeof FavouriteChampionPostgresRepository>) =>
      new FavouriteChampionPostgresRepository(...deps),
  },
  {
    provide: PublishedCatalogRepository,
    inject: [DataDragonWrapper],
    useFactory: (...deps: ConstructorParameters<typeof DataDragonRepository>) =>
      new DataDragonRepository(...deps),
  },
  {
    provide: ChampionRotationRepository,
    inject: [RiotWrapper],
    useFactory: (...deps: ConstructorParameters<typeof ChampionRotationRiotRepository>) =>
      new ChampionRotationRiotRepository(...deps),
  },
];
