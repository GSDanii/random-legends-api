import type { FactoryProvider } from '@nestjs/common';
import { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import { GetLeagueHandler } from '#player/application/league/get-league/get-league.handler';
import { SearchMatchesHandler } from '#player/application/match/search-matches/search-matches.handler';
import { GetRiotAccountHandler } from '#player/application/riot-account/get-riot-account/get-riot-account.handler';
import { LinkRiotAccountHandler } from '#player/application/riot-account/link-riot-account/link-riot-account.handler';
import { UnlinkRiotAccountHandler } from '#player/application/riot-account/unlink-riot-account/unlink-riot-account.handler';
import { PlayerMatchRepository } from '#player/domain/repository/player-match.repository';
import { RiotAccountRepository } from '#player/domain/repository/riot-account.repository';
import { RiotPlayerRepository } from '#player/domain/repository/riot-player.repository';
import { LinkRiotAccountTransactionalService } from '#player/domain/service/link-riot-account.transactional-service';
import { RiotAccountGetter } from '#player/domain/service/riot-account-getter.service';

export const handlers: FactoryProvider[] = [
  {
    provide: LinkRiotAccountHandler,
    inject: [RiotPlayerRepository, LinkRiotAccountTransactionalService],
    useFactory: (...deps: ConstructorParameters<typeof LinkRiotAccountHandler>) =>
      new LinkRiotAccountHandler(...deps),
  },
  {
    provide: GetRiotAccountHandler,
    inject: [RiotAccountGetter],
    useFactory: (...deps: ConstructorParameters<typeof GetRiotAccountHandler>) =>
      new GetRiotAccountHandler(...deps),
  },
  {
    provide: UnlinkRiotAccountHandler,
    inject: [RiotAccountRepository],
    useFactory: (...deps: ConstructorParameters<typeof UnlinkRiotAccountHandler>) =>
      new UnlinkRiotAccountHandler(...deps),
  },
  {
    provide: GetLeagueHandler,
    inject: [RiotAccountGetter, RiotPlayerRepository],
    useFactory: (...deps: ConstructorParameters<typeof GetLeagueHandler>) =>
      new GetLeagueHandler(...deps),
  },
  {
    provide: SearchMatchesHandler,
    inject: [RiotAccountGetter, RiotPlayerRepository, PlayerMatchRepository, CatalogGetter],
    useFactory: (...deps: ConstructorParameters<typeof SearchMatchesHandler>) =>
      new SearchMatchesHandler(...deps),
  },
];
