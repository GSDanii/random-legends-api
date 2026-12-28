import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { GetCurrentUserHandler } from '#user/application/user/get-current-user/get-current-user.handler';
import { GetCurrentUserQuery } from '#user/application/user/get-current-user/get-current-user.query';
import { toUserResponse, UserResponse } from '#user/infrastructure/controller/user/user.response';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users/me')
export class GetCurrentUserController {
  constructor(private readonly getCurrentUser: GetCurrentUserHandler) {}

  @Get()
  @ApiOkResponse({
    description: 'The authenticated user',
    type: UserResponse,
  })
  @ApiProblemResponse(401, 'A valid access token is required')
  async me(@CurrentUser() user: AuthenticatedUser) {
    return toUserResponse(await this.getCurrentUser.handle(new GetCurrentUserQuery(user.userId)));
  }
}
