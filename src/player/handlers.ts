import type { FactoryProvider } from '@nestjs/common';
import { GetLeagueHandler } from '#player/application/league/get-league/get-league.handler';
import { GetMatchHandler } from '#player/application/match/get-match/get-match.handler';
import { GetRivalHandler } from '#player/application/match/get-rival/get-rival.handler';
import { MatchViewBuilder } from '#player/application/match/match-view-builder.service';
import { SearchMatchesHandler } from '#player/application/match/search-matches/search-matches.handler';
import { SearchRivalMatchesHandler } from '#player/application/match/search-rival-matches/search-rival-matches.handler';
import { GetRiotAccountHandler } from '#player/application/riot-account/get-riot-account/get-riot-account.handler';
import { LinkRiotAccountHandler } from '#player/application/riot-account/link-riot-account/link-riot-account.handler';
import { UnlinkRiotAccountHandler } from '#player/application/riot-account/unlink-riot-account/unlink-riot-account.handler';
import { PlayerMatchRepository } from '#player/domain/repository/player-match.repository';
import { RiotAccountRepository } from '#player/domain/repository/riot-account.repository';
import { RiotPlayerRepository } from '#player/domain/repository/riot-player.repository';
import { LinkRiotAccountTransactionalService } from '#player/domain/service/link-riot-account.transactional-service';
import { MatchGetter } from '#player/domain/service/match-getter.service';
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
    inject: [RiotAccountGetter, RiotPlayerRepository, PlayerMatchRepository, MatchViewBuilder],
    useFactory: (...deps: ConstructorParameters<typeof SearchMatchesHandler>) =>
      new SearchMatchesHandler(...deps),
  },
  {
    provide: GetMatchHandler,
    inject: [MatchGetter, MatchViewBuilder],
    useFactory: (...deps: ConstructorParameters<typeof GetMatchHandler>) =>
      new GetMatchHandler(...deps),
  },
  {
    provide: GetRivalHandler,
    inject: [MatchGetter, RiotPlayerRepository],
    useFactory: (...deps: ConstructorParameters<typeof GetRivalHandler>) =>
      new GetRivalHandler(...deps),
  },
  {
    provide: SearchRivalMatchesHandler,
    inject: [MatchGetter, RiotPlayerRepository, MatchViewBuilder],
    useFactory: (...deps: ConstructorParameters<typeof SearchRivalMatchesHandler>) =>
      new SearchRivalMatchesHandler(...deps),
  },
];
