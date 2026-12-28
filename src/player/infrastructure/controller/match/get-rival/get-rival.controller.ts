import { Controller, Get, Param } from '@nestjs/common';
import { GetRivalHandler } from '#player/application/match/get-rival/get-rival.handler';
import { GetRivalQuery } from '#player/application/match/get-rival/get-rival.query';
import { RiotRateLimit } from '#shared/infrastructure/config/rate-limit';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { GetRivalDocs } from './get-rival.docs';

@Controller('users/me/riot-account/matches/:matchId/participants/:number')
export class GetRivalController {
  constructor(private readonly handler: GetRivalHandler) {}

  @Get()
  @RiotRateLimit()
  @GetRivalDocs()
  async getRival(
    @CurrentUser() user: AuthenticatedUser,
    @Param('matchId') matchId: string,
    @Param('number') number: string,
  ) {
    return await this.handler.handle(
      new GetRivalQuery(user.id, matchId, Number(number)),
    );
  }
}
