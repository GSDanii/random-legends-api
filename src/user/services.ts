import type { FactoryProvider } from '@nestjs/common';
import { getDataSourceToken } from '@nestjs/typeorm';
import { UserRepository } from '#user/domain/repository/user.repository';
import { AccessTokenManager } from '#user/domain/service/access-token-manager.service';
import { CreateSessionTransactionalService } from '#user/domain/service/create-session.transactional-service';
import { PasswordHasher } from '#user/domain/service/password-hasher.service';
import { RefreshTokenGenerator } from '#user/domain/service/refresh-token-generator.service';
import { RotateRefreshTokenTransactionalService } from '#user/domain/service/rotate-refresh-token.transactional-service';
import { UserGetter } from '#user/domain/service/user-getter.service';
import { Argon2PasswordHasher } from '#user/infrastructure/service/argon2-password-hasher.service';
import { CreateSessionTypeOrmTransactionalService } from '#user/infrastructure/service/create-session.typeorm-transactional-service';
import { CryptoRefreshTokenGenerator } from '#user/infrastructure/service/crypto-refresh-token-generator.service';
import { JwtAccessTokenManager } from '#user/infrastructure/service/jwt-access-token-manager.service';
import { RotateRefreshTokenTypeOrmTransactionalService } from '#user/infrastructure/service/rotate-refresh-token.typeorm-transactional-service';
import type { Env } from '#/config/env';

export const services = (env: Env): FactoryProvider[] => [
  {
    provide: UserGetter,
    inject: [UserRepository],
    useFactory: (...deps: ConstructorParameters<typeof UserGetter>) => new UserGetter(...deps),
  },
  {
    provide: PasswordHasher,
    useFactory: () => new Argon2PasswordHasher(),
  },
  {
    provide: RefreshTokenGenerator,
    useFactory: () => new CryptoRefreshTokenGenerator(),
  },
  {
    provide: AccessTokenManager,
    useFactory: () =>
      new JwtAccessTokenManager({
        secret: env.JWT_SECRET,
        issuer: env.JWT_ISSUER,
        audience: env.JWT_AUDIENCE,
      }),
  },
  {
    provide: CreateSessionTransactionalService,
    inject: [getDataSourceToken()],
    useFactory: (...deps: ConstructorParameters<typeof CreateSessionTypeOrmTransactionalService>) =>
      new CreateSessionTypeOrmTransactionalService(...deps),
  },
  {
    provide: RotateRefreshTokenTransactionalService,
    inject: [getDataSourceToken()],
    useFactory: (
      ...deps: ConstructorParameters<typeof RotateRefreshTokenTypeOrmTransactionalService>
    ) => new RotateRefreshTokenTypeOrmTransactionalService(...deps),
  },
];
