import type { FactoryProvider } from '@nestjs/common';
import { getDataSourceToken } from '@nestjs/typeorm';
import { RiotAccountRepository } from '#player/domain/repository/riot-account.repository';
import { RiotPlayerRepository } from '#player/domain/repository/riot-player.repository';
import { RiotAccountPostgresRepository } from '#player/infrastructure/repository/riot-account.postgres-repository';
import { RiotPlayerRiotRepository } from '#player/infrastructure/repository/riot-player.riot-repository';
import { RiotWrapper } from '#shared/infrastructure/wrapper/riot-wrapper';

export const repositories: FactoryProvider[] = [
  {
    provide: RiotAccountRepository,
    inject: [getDataSourceToken()],
    useFactory: (...deps: ConstructorParameters<typeof RiotAccountPostgresRepository>) =>
      new RiotAccountPostgresRepository(...deps),
  },
  {
    provide: RiotPlayerRepository,
    inject: [RiotWrapper],
    useFactory: (...deps: ConstructorParameters<typeof RiotPlayerRiotRepository>) =>
      new RiotPlayerRiotRepository(...deps),
  },
];
