import { Body, Controller, HttpCode, Put } from '@nestjs/common';
import { LinkRiotAccountCommand } from '#player/application/riot-account/link-riot-account/link-riot-account.command';
import { LinkRiotAccountHandler } from '#player/application/riot-account/link-riot-account/link-riot-account.handler';
import { linkRiotAccountSchema } from '#player/infrastructure/config/validation-schema/link-riot-account.schema';
import { LinkRiotAccountRequest } from '#player/infrastructure/controller/riot-account/link-riot-account/link-riot-account.request';
import { RiotRateLimit } from '#shared/infrastructure/config/rate-limit';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { JoiRequestBodyValidationPipe } from '#shared/infrastructure/pipe/joi-request-body-validation-pipe.service';
import { LinkRiotAccountDocs } from './link-riot-account.docs';

@Controller('users/me/riot-account')
export class LinkRiotAccountController {
  constructor(private readonly handler: LinkRiotAccountHandler) {}

  @Put()
  @HttpCode(204)
  @RiotRateLimit()
  @LinkRiotAccountDocs()
  async linkRiotAccount(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new JoiRequestBodyValidationPipe(linkRiotAccountSchema))
    { gameName, tagLine, platform }: LinkRiotAccountRequest,
  ): Promise<void> {
    await this.handler.handle(
      new LinkRiotAccountCommand(user.userId, gameName, tagLine, platform),
    );
  }
}
