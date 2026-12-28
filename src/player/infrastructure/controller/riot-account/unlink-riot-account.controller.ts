import { Controller, Delete, HttpCode } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { UnlinkRiotAccountCommand } from '#player/application/riot-account/unlink-riot-account/unlink-riot-account.command';
import { UnlinkRiotAccountHandler } from '#player/application/riot-account/unlink-riot-account/unlink-riot-account.handler';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

@ApiTags('player')
@ApiBearerAuth()
@Controller('users/me/riot-account')
export class UnlinkRiotAccountController {
  constructor(private readonly unlinkRiotAccount: UnlinkRiotAccountHandler) {}

  @Delete()
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'No account is linked' })
  @ApiProblemResponse(401, 'A valid access token is required')
  async unlink(@CurrentUser() user: AuthenticatedUser): Promise<void> {
    await this.unlinkRiotAccount.handle(new UnlinkRiotAccountCommand(user.userId));
  }
}
