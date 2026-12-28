import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AppErrorException } from '../../../../http/app-error.exception';
import { type AuthenticatedUser, CurrentUser } from '../../../../http/auth/current-user.decorator';
import { ApiProblemResponse } from '../../../../http/problem-details';
import { GetCurrentUserHandler } from '../../application/queries/get-current-user.handler';
import { toUserResponse, UserResponse } from '../dto/user.response';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users/me')
export class CurrentUserController {
  constructor(private readonly getCurrentUser: GetCurrentUserHandler) {}

  @Get()
  @ApiOkResponse({ description: 'The authenticated user', type: UserResponse.Output })
  @ApiProblemResponse(401, 'A valid access token is required')
  async me(@CurrentUser() user: AuthenticatedUser) {
    const result = await this.getCurrentUser.execute({ userId: user.userId });
    if (!result.ok) throw new AppErrorException(result.error);
    return toUserResponse(result.value);
  }
}
