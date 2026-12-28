import { type DynamicModule, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { controllers } from '#community/controllers';
import { handlers } from '#community/handlers';
import { repositories } from '#community/repositories';
import { schemas } from '#community/schemas';
import { services } from '#community/services';

@Module({})
export class CommunityModule {
  /** Takes the instances the app already imports, which export the getters used here. */
  static register(modules: { users: DynamicModule; champions: DynamicModule }): DynamicModule {
    return {
      module: CommunityModule,
      imports: [TypeOrmModule.forFeature(schemas), modules.users, modules.champions],
      controllers,
      providers: [...repositories, ...services, ...handlers],
    };
  }
}
