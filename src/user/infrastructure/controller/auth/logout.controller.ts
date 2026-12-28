import { Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { LogoutHandler } from '#user/application/auth/logout/logout.handler';
import { LogoutCommand } from '#user/application/auth/logout/logout.command';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

@ApiTags('auth')
@ApiBearerAuth()
@Controller('auth/logout')
export class LogoutController {
  constructor(private readonly logoutHandler: LogoutHandler) {}

  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'The session is revoked' })
  @ApiProblemResponse(401, 'A valid access token is required')
  async logout(@CurrentUser() user: AuthenticatedUser): Promise<void> {
    await this.logoutHandler.handle(new LogoutCommand(user.sessionId));
  }
}
