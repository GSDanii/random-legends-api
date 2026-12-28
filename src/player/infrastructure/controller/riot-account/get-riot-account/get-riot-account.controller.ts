import { Controller, Get } from '@nestjs/common';
import { GetRiotAccountHandler } from '#player/application/riot-account/get-riot-account/get-riot-account.handler';
import { GetRiotAccountQuery } from '#player/application/riot-account/get-riot-account/get-riot-account.query';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { GetRiotAccountDocs } from './get-riot-account.docs';

@Controller('users/me/riot-account')
export class GetRiotAccountController {
  constructor(private readonly handler: GetRiotAccountHandler) {}

  @Get()
  @GetRiotAccountDocs()
  async getRiotAccount(@CurrentUser() user: AuthenticatedUser) {
    return await this.handler.handle(new GetRiotAccountQuery(user.userId));
  }
}
