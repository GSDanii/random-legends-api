import type { FactoryProvider } from '@nestjs/common';
import { getDataSourceToken } from '@nestjs/typeorm';
import { RiotAccountRepository } from '#player/domain/repository/riot-account.repository';
import { LinkRiotAccountTransactionalService } from '#player/domain/service/link-riot-account.transactional-service';
import { RiotAccountGetter } from '#player/domain/service/riot-account-getter.service';
import { LinkRiotAccountTypeOrmTransactionalService } from '#player/infrastructure/service/link-riot-account.typeorm-transactional-service';

export const services: FactoryProvider[] = [
  {
    provide: RiotAccountGetter,
    inject: [RiotAccountRepository],
    useFactory: (...deps: ConstructorParameters<typeof RiotAccountGetter>) =>
      new RiotAccountGetter(...deps),
  },
  {
    provide: LinkRiotAccountTransactionalService,
    inject: [getDataSourceToken()],
    useFactory: (
      ...deps: ConstructorParameters<typeof LinkRiotAccountTypeOrmTransactionalService>
    ) => new LinkRiotAccountTypeOrmTransactionalService(...deps),
  },
];
