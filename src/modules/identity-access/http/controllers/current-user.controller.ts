import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { type AuthenticatedUser, CurrentUser } from '#/http/auth/current-user.decorator';
import { ApiProblemResponse } from '#/http/problem-details';
import { GetCurrentUserHandler } from '#/modules/identity-access/application/queries/get-current-user.handler';
import { toUserResponse, UserResponse } from '#/modules/identity-access/http/dto/user.response';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users/me')
export class CurrentUserController {
  constructor(private readonly getCurrentUser: GetCurrentUserHandler) {}

  @Get()
  @ApiOkResponse({ description: 'The authenticated user', type: UserResponse.Output })
  @ApiProblemResponse(401, 'A valid access token is required')
  async me(@CurrentUser() user: AuthenticatedUser) {
    return toUserResponse(await this.getCurrentUser.execute({ userId: user.userId }));
  }
}
