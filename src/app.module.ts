import { type DynamicModule, Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import type { Env } from '#/config/env';
import { databaseOptions } from '#/database/database.options';
import { CommunityModule } from '#community/community.module';
import { ChampionModule } from '#champion/champion.module';
import { PlayerModule } from '#player/player.module';
import { UserModule } from '#user/user.module';
import { loggerParams } from '#shared/infrastructure/config/logging';
import { rateLimit } from '#shared/infrastructure/config/rate-limit';
import { HealthModule } from '#shared/infrastructure/controller/health/health.module';
import { HttpModule } from '#shared/infrastructure/http/http.module';
import { RiotModule } from '#shared/infrastructure/wrapper/riot.module';

@Module({})
export class AppModule {
  static register(env: Env): DynamicModule {
    // Built once and shared: registering a module again would create a second copy of it.
    const users = UserModule.register(env);
    const riot = RiotModule.register(env);
    const champions = ChampionModule.register(env, riot);
    return {
      module: AppModule,
      imports: [
        LoggerModule.forRoot(loggerParams(env)),
        TypeOrmModule.forRoot({ ...databaseOptions(env.DATABASE_URL), autoLoadEntities: true }),
        HttpModule,
        ThrottlerModule.forRoot([rateLimit(env)]),
        HealthModule,
        users,
        champions,
        CommunityModule.register({ users, champions }),
        PlayerModule.register({ champions, riot }),
      ],
    };
  }
}
