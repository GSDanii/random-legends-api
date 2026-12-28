import { type DynamicModule, Module } from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { controllers } from '#user/controllers';
import { AccessTokenManager } from '#user/domain/service/access-token-manager.service';
import { UserGetter } from '#user/domain/service/user-getter.service';
import { handlers } from '#user/handlers';
import { JwtAuthGuard } from '#user/infrastructure/auth/jwt-auth.guard';
import { repositories } from '#user/repositories';
import { schemas } from '#user/schemas';
import { services } from '#user/services';
import type { Env } from '#/config/env';

const RATE_LIMIT_WINDOW_MS = 60_000;

@Module({})
export class UserModule {
  static register(env: Env): DynamicModule {
    return {
      module: UserModule,
      imports: [
        TypeOrmModule.forFeature(schemas),
        ThrottlerModule.forRoot([{ ttl: RATE_LIMIT_WINDOW_MS, limit: env.AUTH_RATE_LIMIT }]),
      ],
      controllers,
      providers: [
        ...repositories,
        ...services(env),
        ...handlers,
        {
          provide: APP_GUARD,
          inject: [Reflector, AccessTokenManager],
          useFactory: (...deps: ConstructorParameters<typeof JwtAuthGuard>) =>
            new JwtAuthGuard(...deps),
        },
      ],
      exports: [UserGetter],
    };
  }
}
