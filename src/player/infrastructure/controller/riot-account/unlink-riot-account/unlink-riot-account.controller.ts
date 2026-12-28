import { Controller, Delete, HttpCode } from '@nestjs/common';
import { UnlinkRiotAccountCommand } from '#player/application/riot-account/unlink-riot-account/unlink-riot-account.command';
import { UnlinkRiotAccountHandler } from '#player/application/riot-account/unlink-riot-account/unlink-riot-account.handler';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { UnlinkRiotAccountDocs } from './unlink-riot-account.docs';

@Controller('users/me/riot-account')
export class UnlinkRiotAccountController {
  constructor(private readonly handler: UnlinkRiotAccountHandler) {}

  @Delete()
  @HttpCode(204)
  @UnlinkRiotAccountDocs()
  async unlinkRiotAccount(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<void> {
    await this.handler.handle(new UnlinkRiotAccountCommand(user.userId));
  }
}
