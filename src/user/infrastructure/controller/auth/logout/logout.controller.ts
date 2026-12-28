import { Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { LogoutHandler } from '#user/application/auth/logout/logout.handler';
import { LogoutCommand } from '#user/application/auth/logout/logout.command';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { LogoutDocs } from './logout.docs';

@Controller('auth/logout')
export class LogoutController {
  constructor(private readonly handler: LogoutHandler) {}

  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  @LogoutDocs()
  async logout(@CurrentUser() user: AuthenticatedUser): Promise<void> {
    await this.handler.handle(new LogoutCommand(user.sessionId));
  }
}
