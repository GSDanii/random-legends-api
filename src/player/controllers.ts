import { GetLeagueController } from '#player/infrastructure/controller/league/get-league/get-league.controller';
import { SearchMatchesController } from '#player/infrastructure/controller/match/search-matches/search-matches.controller';
import { GetRiotAccountController } from '#player/infrastructure/controller/riot-account/get-riot-account/get-riot-account.controller';
import { LinkRiotAccountController } from '#player/infrastructure/controller/riot-account/link-riot-account/link-riot-account.controller';
import { UnlinkRiotAccountController } from '#player/infrastructure/controller/riot-account/unlink-riot-account/unlink-riot-account.controller';

export const controllers = [
  LinkRiotAccountController,
  GetRiotAccountController,
  UnlinkRiotAccountController,
  GetLeagueController,
  SearchMatchesController,
];
