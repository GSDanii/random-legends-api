import { randomUUID } from 'node:crypto';
import type { FactoryProvider } from '@nestjs/common';
import { LoginHandler } from '#user/application/auth/login/login.handler';
import { LogoutHandler } from '#user/application/auth/logout/logout.handler';
import { RefreshSessionHandler } from '#user/application/auth/refresh-session/refresh-session.handler';
import { GetCurrentUserHandler } from '#user/application/user/get-current-user/get-current-user.handler';
import { RegisterUserHandler } from '#user/application/user/register-user/register-user.handler';
import { SessionRepository } from '#user/domain/repository/session.repository';
import { UserRepository } from '#user/domain/repository/user.repository';
import { AccessTokenManager } from '#user/domain/service/access-token-manager.service';
import { CreateSessionTransactionalService } from '#user/domain/service/create-session.transactional-service';
import { PasswordHasher } from '#user/domain/service/password-hasher.service';
import { RefreshTokenGenerator } from '#user/domain/service/refresh-token-generator.service';
import { RotateRefreshTokenTransactionalService } from '#user/domain/service/rotate-refresh-token.transactional-service';

export const handlers: FactoryProvider[] = [
  {
    provide: RegisterUserHandler,
    inject: [UserRepository, PasswordHasher],
    useFactory: (...deps: ConstructorParameters<typeof RegisterUserHandler>) =>
      new RegisterUserHandler(...deps),
  },
  {
    provide: LoginHandler,
    inject: [
      UserRepository,
      CreateSessionTransactionalService,
      PasswordHasher,
      RefreshTokenGenerator,
      AccessTokenManager,
    ],
    useFactory: async (
      users: UserRepository,
      createSession: CreateSessionTransactionalService,
      hasher: PasswordHasher,
      refreshTokens: RefreshTokenGenerator,
      accessTokens: AccessTokenManager,
    ) =>
      new LoginHandler(
        users,
        createSession,
        hasher,
        refreshTokens,
        accessTokens,
        // Computed once, at startup.
        await hasher.hash(randomUUID()),
      ),
  },
  {
    provide: RefreshSessionHandler,
    inject: [RotateRefreshTokenTransactionalService, RefreshTokenGenerator, AccessTokenManager],
    useFactory: (...deps: ConstructorParameters<typeof RefreshSessionHandler>) =>
      new RefreshSessionHandler(...deps),
  },
  {
    provide: LogoutHandler,
    inject: [SessionRepository],
    useFactory: (...deps: ConstructorParameters<typeof LogoutHandler>) =>
      new LogoutHandler(...deps),
  },
  {
    provide: GetCurrentUserHandler,
    inject: [UserRepository],
    useFactory: (...deps: ConstructorParameters<typeof GetCurrentUserHandler>) =>
      new GetCurrentUserHandler(...deps),
  },
];
