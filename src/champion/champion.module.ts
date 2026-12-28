import { HttpModule } from '@nestjs/axios';
import { type DynamicModule, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { controllers } from '#champion/controllers';
import { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import { handlers } from '#champion/handlers';
import { DataDragonUrls } from '#champion/infrastructure/service/data-dragon-urls.service';
import { repositories } from '#champion/repositories';
import { schemas } from '#champion/schemas';
import { services } from '#champion/services';
import type { Env } from '#/config/env';
import { DataDragonWrapper } from '#shared/infrastructure/wrapper/data-dragon-wrapper';

@Module({})
export class ChampionModule {
  /** Takes the RiotModule instance of the app. */
  static register(env: Pick<Env, 'DATA_DRAGON_URL'>, riot: DynamicModule): DynamicModule {
    return {
      module: ChampionModule,
      imports: [
        HttpModule.register({ baseURL: env.DATA_DRAGON_URL }),
        TypeOrmModule.forFeature(schemas),
        riot,
      ],
      controllers,
      providers: [
        DataDragonWrapper,
        { provide: DataDragonUrls, useFactory: () => new DataDragonUrls(env.DATA_DRAGON_URL) },
        ...repositories,
        ...services,
        ...handlers,
      ],
      exports: [CatalogGetter],
    };
  }
}
