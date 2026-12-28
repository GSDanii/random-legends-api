import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { RegisterUserHandler } from '#user/application/user/register-user/register-user.handler';
import { RegisterUserCommand } from '#user/application/user/register-user/register-user.command';
import { RegisterUserRequest } from '#user/infrastructure/controller/user/register-user/register-user.request';
import { registerUserSchema } from '#user/infrastructure/config/validation-schema/register-user.schema';
import { toUserResponse, UserResponse } from '#user/infrastructure/controller/user/user.response';
import { JoiRequestBodyValidationPipe } from '#shared/infrastructure/pipe/joi-request-body-validation-pipe.service';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

@ApiTags('auth')
@Controller('auth/register')
export class RegisterUserController {
  constructor(private readonly registerUser: RegisterUserHandler) {}

  @Post()
  @Public()
  @UseGuards(ThrottlerGuard)
  @ApiCreatedResponse({
    description: 'The new user',
    type: UserResponse,
  })
  @ApiProblemResponse(400, 'The request or one of its fields is not valid')
  @ApiProblemResponse(409, 'The email or the username is already in use')
  @ApiProblemResponse(429, 'Too many requests')
  async register(
    @Body(new JoiRequestBodyValidationPipe(registerUserSchema))
    { email, username, password }: RegisterUserRequest,
  ) {
    return toUserResponse(
      await this.registerUser.handle(new RegisterUserCommand(email, username, password)),
    );
  }
}
