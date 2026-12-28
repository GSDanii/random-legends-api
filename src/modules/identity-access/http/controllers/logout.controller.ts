import { Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { type AuthenticatedUser, CurrentUser } from '#/http/auth/current-user.decorator';
import { ApiProblemResponse } from '#/http/problem-details';
import { LogoutHandler } from '#/modules/identity-access/application/commands/logout.handler';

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
    await this.logoutHandler.execute({ sessionId: user.sessionId });
  }
}
