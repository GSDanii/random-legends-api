import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { GetLeagueHandler } from '#player/application/league/get-league/get-league.handler';
import { GetLeagueQuery } from '#player/application/league/get-league/get-league.query';
import { LeagueResponse } from '#player/infrastructure/controller/league/get-league/get-league.response';
import { RiotRateLimit } from '#shared/infrastructure/config/rate-limit';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

@ApiTags('player')
@ApiBearerAuth()
@Controller('users/me/riot-account/league')
export class GetLeagueController {
  constructor(private readonly getLeague: GetLeagueHandler) {}

  @Get()
  @RiotRateLimit()
  @ApiOkResponse({
    description: 'The ranked queues, empty when unranked',
    type: LeagueResponse,
  })
  @ApiProblemResponse(401, 'A valid access token is required')
  @ApiProblemResponse(404, 'No Riot account is linked')
  @ApiProblemResponse(503, 'Riot is not available')
  async get(@CurrentUser() user: AuthenticatedUser) {
    return { items: await this.getLeague.handle(new GetLeagueQuery(user.userId)) };
  }
}
