import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { RegisterUserHandler } from '#user/application/user/register-user/register-user.handler';
import { RegisterUserCommand } from '#user/application/user/register-user/register-user.command';
import { RegisterUserRequest } from '#user/infrastructure/controller/user/register-user/register-user.request';
import { registerUserSchema } from '#user/infrastructure/config/validation-schema/register-user.schema';
import { toUserResponse } from '#user/infrastructure/controller/user/user.response';
import { JoiRequestBodyValidationPipe } from '#shared/infrastructure/pipe/joi-request-body-validation-pipe.service';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { RegisterUserDocs } from './register-user.docs';

@Controller('auth/register')
export class RegisterUserController {
  constructor(private readonly handler: RegisterUserHandler) {}

  @Post()
  @Public()
  @UseGuards(ThrottlerGuard)
  @RegisterUserDocs()
  async registerUser(
    @Body(new JoiRequestBodyValidationPipe(registerUserSchema))
    { email, username, password }: RegisterUserRequest,
  ) {
    return toUserResponse(
      await this.handler.handle(
        new RegisterUserCommand(email, username, password),
      ),
    );
  }
}
