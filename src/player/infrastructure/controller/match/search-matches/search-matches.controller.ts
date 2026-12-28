import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { SearchMatchesHandler } from '#player/application/match/search-matches/search-matches.handler';
import { SearchMatchesQuery } from '#player/application/match/search-matches/search-matches.query';
import { searchMatchesSchema } from '#player/infrastructure/config/validation-schema/search-matches.schema';
import { SearchMatchesRequest } from '#player/infrastructure/controller/match/search-matches/search-matches.request';
import { MatchPageResponse } from '#player/infrastructure/controller/match/search-matches/search-matches.response';
import { RiotRateLimit } from '#shared/infrastructure/config/rate-limit';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';
import { JoiRequestQueryParamValidationPipe } from '#shared/infrastructure/pipe/joi-request-query-param-validation-pipe.service';

@ApiTags('player')
@ApiBearerAuth()
@Controller('users/me/riot-account/matches')
export class SearchMatchesController {
  constructor(private readonly searchMatches: SearchMatchesHandler) {}

  @Get()
  @RiotRateLimit()
  @ApiOkResponse({
    description: 'The most recent matches first. An empty page is the end',
    type: MatchPageResponse,
  })
  @ApiProblemResponse(400, 'A query parameter is not valid')
  @ApiProblemResponse(401, 'A valid access token is required')
  @ApiProblemResponse(404, 'No Riot account is linked')
  @ApiProblemResponse(409, 'The linked account changed meanwhile')
  @ApiProblemResponse(503, 'Riot is not available')
  async list(
    @CurrentUser() user: AuthenticatedUser,
    @Query(new JoiRequestQueryParamValidationPipe(searchMatchesSchema))
    { type, page, pageSize }: SearchMatchesRequest,
  ) {
    const items = await this.searchMatches.handle(
      new SearchMatchesQuery(user.userId, type, page, pageSize),
    );
    return { items, page, pageSize };
  }
}
