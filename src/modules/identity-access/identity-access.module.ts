import { randomUUID } from 'node:crypto';
import { type DynamicModule, Module } from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PersistenceModule } from '#/building-blocks/infrastructure/persistence.module';
import { SystemClock } from '#/building-blocks/infrastructure/system-clock';
import { TypeOrmUnitOfWork } from '#/building-blocks/infrastructure/typeorm-unit-of-work';
import type { Env } from '#/config/env';
import { USER_DIRECTORY } from './application/contracts/user-directory';
import { LoginHandler } from './application/commands/login.handler';
import { LogoutHandler } from './application/commands/logout.handler';
import { RefreshSessionHandler } from './application/commands/refresh-session.handler';
import { RegisterUserHandler } from './application/commands/register-user.handler';
import { GetCurrentUserHandler } from './application/queries/get-current-user.handler';
import { AccessTokenGuard } from './http/access-token.guard';
import { CurrentUserController } from './http/controllers/current-user.controller';
import { LoginController } from './http/controllers/login.controller';
import { LogoutController } from './http/controllers/logout.controller';
import { RefreshController } from './http/controllers/refresh.controller';
import { RegisterController } from './http/controllers/register.controller';
import { refreshTokenSchema } from './infrastructure/persistence/refresh-token.orm-entity';
import { sessionSchema } from './infrastructure/persistence/session.orm-entity';
import { TypeOrmCurrentUserFinder } from './infrastructure/persistence/typeorm-current-user.finder';
import { TypeOrmSessionRepository } from './infrastructure/persistence/typeorm-session.repository';
import { TypeOrmUserDirectory } from './infrastructure/persistence/typeorm-user-directory';
import { TypeOrmUserRepository } from './infrastructure/persistence/typeorm-user.repository';
import { userSchema } from './infrastructure/persistence/user.orm-entity';
import { Argon2PasswordHasher } from './infrastructure/security/argon2-password-hasher';
import { CryptoRefreshTokenGenerator } from './infrastructure/security/crypto-refresh-token-generator';
import { JwtAccessTokens } from './infrastructure/security/jwt-access-tokens';

const RATE_LIMIT_WINDOW_MS = 60_000;

@Module({})
export class IdentityAccessModule {
  static register(env: Env): DynamicModule {
    return {
      module: IdentityAccessModule,
      imports: [
        PersistenceModule,
        TypeOrmModule.forFeature([userSchema, sessionSchema, refreshTokenSchema]),
        ThrottlerModule.forRoot([{ ttl: RATE_LIMIT_WINDOW_MS, limit: env.AUTH_RATE_LIMIT }]),
      ],
      controllers: [
        RegisterController,
        LoginController,
        RefreshController,
        LogoutController,
        CurrentUserController,
      ],
      exports: [USER_DIRECTORY],
      providers: [
        {
          provide: USER_DIRECTORY,
          inject: [TypeOrmUnitOfWork],
          useFactory: (unitOfWork: TypeOrmUnitOfWork) => new TypeOrmUserDirectory(unitOfWork),
        },
        {
          provide: JwtAccessTokens,
          useFactory: () =>
            new JwtAccessTokens({
              secret: env.JWT_SECRET,
              issuer: env.JWT_ISSUER,
              audience: env.JWT_AUDIENCE,
            }),
        },
        { provide: Argon2PasswordHasher, useFactory: () => new Argon2PasswordHasher() },
        {
          provide: CryptoRefreshTokenGenerator,
          useFactory: () => new CryptoRefreshTokenGenerator(),
        },
        {
          provide: TypeOrmUserRepository,
          inject: [TypeOrmUnitOfWork],
          useFactory: (unitOfWork: TypeOrmUnitOfWork) => new TypeOrmUserRepository(unitOfWork),
        },
        {
          provide: TypeOrmSessionRepository,
          inject: [TypeOrmUnitOfWork],
          useFactory: (unitOfWork: TypeOrmUnitOfWork) => new TypeOrmSessionRepository(unitOfWork),
        },
        {
          provide: TypeOrmCurrentUserFinder,
          inject: [TypeOrmUnitOfWork],
          useFactory: (unitOfWork: TypeOrmUnitOfWork) => new TypeOrmCurrentUserFinder(unitOfWork),
        },
        {
          provide: RegisterUserHandler,
          inject: [TypeOrmUserRepository, Argon2PasswordHasher, SystemClock],
          useFactory: (...deps: ConstructorParameters<typeof RegisterUserHandler>) =>
            new RegisterUserHandler(...deps),
        },
        {
          provide: LoginHandler,
          inject: [
            TypeOrmUserRepository,
            TypeOrmSessionRepository,
            Argon2PasswordHasher,
            CryptoRefreshTokenGenerator,
            JwtAccessTokens,
            TypeOrmUnitOfWork,
            SystemClock,
          ],
          useFactory: async (
            users: TypeOrmUserRepository,
            sessions: TypeOrmSessionRepository,
            hasher: Argon2PasswordHasher,
            refreshTokens: CryptoRefreshTokenGenerator,
            accessTokens: JwtAccessTokens,
            unitOfWork: TypeOrmUnitOfWork,
            clock: SystemClock,
          ) =>
            new LoginHandler(
              users,
              sessions,
              hasher,
              refreshTokens,
              accessTokens,
              unitOfWork,
              clock,
              // Computed once, at startup.
              await hasher.hash(randomUUID()),
            ),
        },
        {
          provide: RefreshSessionHandler,
          inject: [
            TypeOrmUserRepository,
            TypeOrmSessionRepository,
            CryptoRefreshTokenGenerator,
            JwtAccessTokens,
            TypeOrmUnitOfWork,
            SystemClock,
          ],
          useFactory: (...deps: ConstructorParameters<typeof RefreshSessionHandler>) =>
            new RefreshSessionHandler(...deps),
        },
        {
          provide: LogoutHandler,
          inject: [TypeOrmSessionRepository, SystemClock],
          useFactory: (...deps: ConstructorParameters<typeof LogoutHandler>) =>
            new LogoutHandler(...deps),
        },
        {
          provide: GetCurrentUserHandler,
          inject: [TypeOrmCurrentUserFinder],
          useFactory: (...deps: ConstructorParameters<typeof GetCurrentUserHandler>) =>
            new GetCurrentUserHandler(...deps),
        },
        {
          provide: APP_GUARD,
          inject: [Reflector, JwtAccessTokens],
          useFactory: (...deps: ConstructorParameters<typeof AccessTokenGuard>) =>
            new AccessTokenGuard(...deps),
        },
      ],
    };
  }
}
