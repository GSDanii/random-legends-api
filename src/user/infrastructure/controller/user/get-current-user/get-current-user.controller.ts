import { Controller, Get } from '@nestjs/common';
import { GetCurrentUserHandler } from '#user/application/user/get-current-user/get-current-user.handler';
import { GetCurrentUserQuery } from '#user/application/user/get-current-user/get-current-user.query';
import { toUserResponse } from '#user/infrastructure/controller/user/user.response';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { GetCurrentUserDocs } from './get-current-user.docs';

@Controller('users/me')
export class GetCurrentUserController {
  constructor(private readonly handler: GetCurrentUserHandler) {}

  @Get()
  @GetCurrentUserDocs()
  async getCurrentUser(@CurrentUser() user: AuthenticatedUser) {
    return toUserResponse(
      await this.handler.handle(new GetCurrentUserQuery(user.userId)),
    );
  }
}
