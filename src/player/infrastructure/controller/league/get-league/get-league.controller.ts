import { Controller, Get } from '@nestjs/common';
import { GetLeagueHandler } from '#player/application/league/get-league/get-league.handler';
import { GetLeagueQuery } from '#player/application/league/get-league/get-league.query';
import { RiotRateLimit } from '#shared/infrastructure/config/rate-limit';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { GetLeagueDocs } from './get-league.docs';

@Controller('users/me/riot-account/league')
export class GetLeagueController {
  constructor(private readonly handler: GetLeagueHandler) {}

  @Get()
  @RiotRateLimit()
  @GetLeagueDocs()
  async getLeague(@CurrentUser() user: AuthenticatedUser) {
    return {
      items: await this.handler.handle(new GetLeagueQuery(user.userId)),
    };
  }
}
