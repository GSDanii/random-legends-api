import { Controller, Get, Query } from '@nestjs/common';
import { SearchMatchesHandler } from '#player/application/match/search-matches/search-matches.handler';
import { SearchMatchesQuery } from '#player/application/match/search-matches/search-matches.query';
import { searchMatchesSchema } from '#player/infrastructure/config/validation-schema/search-matches.schema';
import { SearchMatchesRequest } from '#player/infrastructure/controller/match/search-matches/search-matches.request';
import { RiotRateLimit } from '#shared/infrastructure/config/rate-limit';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { JoiRequestQueryParamValidationPipe } from '#shared/infrastructure/pipe/joi-request-query-param-validation-pipe.service';
import { SearchMatchesDocs } from './search-matches.docs';

@Controller('users/me/riot-account/matches')
export class SearchMatchesController {
  constructor(private readonly handler: SearchMatchesHandler) {}

  @Get()
  @RiotRateLimit()
  @SearchMatchesDocs()
  async searchMatches(
    @CurrentUser() user: AuthenticatedUser,
    @Query(new JoiRequestQueryParamValidationPipe(searchMatchesSchema))
    { type, page, pageSize }: SearchMatchesRequest,
  ) {
    const items = await this.handler.handle(
      new SearchMatchesQuery(user.userId, type, page, pageSize),
    );
    return { items, page, pageSize };
  }
}
