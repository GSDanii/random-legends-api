import { type DynamicModule, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import type { Env } from './config/env';
import { databaseOptions } from './database/database.options';
import { HealthModule } from './http/health/health.module';
import { HttpModule } from './http/http.module';
import { loggerParams } from './http/logging';
import { ChampionsModule } from './modules/champions/champions.module';
import { CommunityModule } from './modules/community/community.module';
import { IdentityAccessModule } from './modules/identity-access/identity-access.module';

@Module({})
export class AppModule {
  static register(env: Env): DynamicModule {
    // Built once and shared: registering a module again would create a second copy of it.
    const identityAccess = IdentityAccessModule.register(env);
    const champions = ChampionsModule.register(env);
    return {
      module: AppModule,
      imports: [
        LoggerModule.forRoot(loggerParams(env)),
        TypeOrmModule.forRoot({ ...databaseOptions(env.DATABASE_URL), autoLoadEntities: true }),
        HttpModule,
        HealthModule,
        identityAccess,
        champions,
        CommunityModule.register({ identityAccess, champions }),
      ],
    };
  }
}
