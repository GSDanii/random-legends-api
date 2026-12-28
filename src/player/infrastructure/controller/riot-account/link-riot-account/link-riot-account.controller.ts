import { Body, Controller, HttpCode, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { LinkRiotAccountCommand } from '#player/application/riot-account/link-riot-account/link-riot-account.command';
import { LinkRiotAccountHandler } from '#player/application/riot-account/link-riot-account/link-riot-account.handler';
import { linkRiotAccountSchema } from '#player/infrastructure/config/validation-schema/link-riot-account.schema';
import { LinkRiotAccountRequest } from '#player/infrastructure/controller/riot-account/link-riot-account/link-riot-account.request';
import { RiotRateLimit } from '#shared/infrastructure/config/rate-limit';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';
import { JoiRequestBodyValidationPipe } from '#shared/infrastructure/pipe/joi-request-body-validation-pipe.service';

@ApiTags('player')
@ApiBearerAuth()
@Controller('users/me/riot-account')
export class LinkRiotAccountController {
  constructor(private readonly linkRiotAccount: LinkRiotAccountHandler) {}

  @Put()
  @HttpCode(204)
  @RiotRateLimit()
  @ApiNoContentResponse({ description: 'The account is linked, in place of any other' })
  @ApiProblemResponse(400, 'The request or the Riot ID is not valid')
  @ApiProblemResponse(401, 'A valid access token is required')
  @ApiProblemResponse(404, 'There is no such player on that platform')
  @ApiProblemResponse(503, 'Riot is not available')
  async link(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new JoiRequestBodyValidationPipe(linkRiotAccountSchema))
    { gameName, tagLine, platform }: LinkRiotAccountRequest,
  ): Promise<void> {
    await this.linkRiotAccount.handle(
      new LinkRiotAccountCommand(user.userId, gameName, tagLine, platform),
    );
  }
}
