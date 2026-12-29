import { Controller, Get, Param, Query } from '@nestjs/common';
import { SearchRivalMatchesHandler } from '#player/application/match/search-rival-matches/search-rival-matches.handler';
import { SearchRivalMatchesQuery } from '#player/application/match/search-rival-matches/search-rival-matches.query';
import { searchMatchesSchema } from '#player/infrastructure/config/validation-schema/search-matches.schema';
import { SearchMatchesRequest } from '#player/infrastructure/controller/match/search-matches/search-matches.request';
import { RiotRateLimit } from '#shared/infrastructure/config/rate-limit';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { JoiRequestQueryParamValidationPipe } from '#shared/infrastructure/pipe/joi-request-query-param-validation-pipe.service';
import { SearchRivalMatchesDocs } from './search-rival-matches.docs';

@Controller(
  'users/me/riot-account/matches/:matchId/participants/:number/matches',
)
export class SearchRivalMatchesController {
  constructor(private readonly handler: SearchRivalMatchesHandler) {}

  @Get()
  @RiotRateLimit()
  @SearchRivalMatchesDocs()
  async searchRivalMatches(
    @CurrentUser() user: AuthenticatedUser,
    @Param('matchId') matchId: string,
    @Param('number') number: string,
    @Query(new JoiRequestQueryParamValidationPipe(searchMatchesSchema))
    { type, page, pageSize }: SearchMatchesRequest,
  ) {
    const items = await this.handler.handle(
      new SearchRivalMatchesQuery(
        user.id,
        matchId,
        Number(number),
        type,
        page,
        pageSize,
      ),
    );
    return { items, page, pageSize };
  }
}
