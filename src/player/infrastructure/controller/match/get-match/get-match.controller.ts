import { Controller, Get, Param } from '@nestjs/common';
import { GetMatchHandler } from '#player/application/match/get-match/get-match.handler';
import { GetMatchQuery } from '#player/application/match/get-match/get-match.query';
import { RiotRateLimit } from '#shared/infrastructure/config/rate-limit';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { GetMatchDocs } from './get-match.docs';

@Controller('users/me/riot-account/matches/:matchId')
export class GetMatchController {
  constructor(private readonly handler: GetMatchHandler) {}

  @Get()
  @RiotRateLimit()
  @GetMatchDocs()
  async getMatch(
    @CurrentUser() user: AuthenticatedUser,
    @Param('matchId') matchId: string,
  ) {
    return await this.handler.handle(new GetMatchQuery(user.id, matchId));
  }
}
