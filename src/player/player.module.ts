import { type DynamicModule, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { controllers } from '#player/controllers';
import { handlers } from '#player/handlers';
import { repositories } from '#player/repositories';
import { schemas } from '#player/schemas';
import { services } from '#player/services';

@Module({})
export class PlayerModule {
  /** Takes the instances the app already imports. */
  static register(modules: { champions: DynamicModule; riot: DynamicModule }): DynamicModule {
    return {
      module: PlayerModule,
      imports: [TypeOrmModule.forFeature(schemas), modules.champions, modules.riot],
      controllers,
      providers: [...repositories, ...services, ...handlers],
    };
  }
}
