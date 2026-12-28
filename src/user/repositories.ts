import type { FactoryProvider } from '@nestjs/common';
import { getDataSourceToken } from '@nestjs/typeorm';
import { SessionRepository } from '#user/domain/repository/session.repository';
import { UserRepository } from '#user/domain/repository/user.repository';
import { SessionPostgresRepository } from '#user/infrastructure/repository/session.postgres-repository';
import { UserPostgresRepository } from '#user/infrastructure/repository/user.postgres-repository';

export const repositories: FactoryProvider[] = [
  {
    provide: UserRepository,
    inject: [getDataSourceToken()],
    useFactory: (...deps: ConstructorParameters<typeof UserPostgresRepository>) =>
      new UserPostgresRepository(...deps),
  },
  {
    provide: SessionRepository,
    inject: [getDataSourceToken()],
    useFactory: (...deps: ConstructorParameters<typeof SessionPostgresRepository>) =>
      new SessionPostgresRepository(...deps),
  },
];
