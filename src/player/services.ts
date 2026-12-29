import type { FactoryProvider } from '@nestjs/common';
import { getDataSourceToken } from '@nestjs/typeorm';
import { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import { RiotAccountRepository } from '#player/domain/repository/riot-account.repository';
import { MatchViewBuilder } from '#player/application/match/match-view-builder.service';
import { RiotPlayerRepository } from '#player/domain/repository/riot-player.repository';
import { LinkRiotAccountTransactionalService } from '#player/domain/service/link-riot-account.transactional-service';
import { MatchGetter } from '#player/domain/service/match-getter.service';
import { MatchHistory } from '#player/domain/service/match-history.service';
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
    provide: MatchGetter,
    inject: [RiotAccountGetter, RiotPlayerRepository],
    useFactory: (...deps: ConstructorParameters<typeof MatchGetter>) => new MatchGetter(...deps),
  },
  {
    provide: MatchHistory,
    inject: [RiotPlayerRepository],
    useFactory: (...deps: ConstructorParameters<typeof MatchHistory>) => new MatchHistory(...deps),
  },
  {
    provide: MatchViewBuilder,
    inject: [CatalogGetter],
    useFactory: (...deps: ConstructorParameters<typeof MatchViewBuilder>) =>
      new MatchViewBuilder(...deps),
  },
  {
    provide: LinkRiotAccountTransactionalService,
    inject: [getDataSourceToken()],
    useFactory: (
      ...deps: ConstructorParameters<typeof LinkRiotAccountTypeOrmTransactionalService>
    ) => new LinkRiotAccountTypeOrmTransactionalService(...deps),
  },
];
