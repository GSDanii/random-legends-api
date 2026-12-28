import { type DynamicModule, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import type { Env } from './config/env';
import { databaseOptions } from './database/database.options';
import { HealthModule } from './http/health/health.module';
import { HttpModule } from './http/http.module';
import { loggerParams } from './http/logging';
import { ChampionsModule } from './modules/champions/champions.module';
import { IdentityAccessModule } from './modules/identity-access/identity-access.module';

@Module({})
export class AppModule {
  static register(env: Env): DynamicModule {
    return {
      module: AppModule,
      imports: [
        LoggerModule.forRoot(loggerParams(env)),
        TypeOrmModule.forRoot({ ...databaseOptions(env.DATABASE_URL), autoLoadEntities: true }),
        HttpModule,
        HealthModule,
        IdentityAccessModule.register(env),
        ChampionsModule.register(env),
      ],
    };
  }
}
