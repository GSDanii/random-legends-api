import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { GetRiotAccountHandler } from '#player/application/riot-account/get-riot-account/get-riot-account.handler';
import { GetRiotAccountQuery } from '#player/application/riot-account/get-riot-account/get-riot-account.query';
import { RiotAccountResponse } from '#player/infrastructure/controller/riot-account/get-riot-account/get-riot-account.response';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

@ApiTags('player')
@ApiBearerAuth()
@Controller('users/me/riot-account')
export class GetRiotAccountController {
  constructor(private readonly getRiotAccount: GetRiotAccountHandler) {}

  @Get()
  @ApiOkResponse({
    description: 'The linked account',
    type: RiotAccountResponse,
  })
  @ApiProblemResponse(401, 'A valid access token is required')
  @ApiProblemResponse(404, 'No Riot account is linked')
  async get(@CurrentUser() user: AuthenticatedUser) {
    return await this.getRiotAccount.handle(new GetRiotAccountQuery(user.userId));
  }
}
