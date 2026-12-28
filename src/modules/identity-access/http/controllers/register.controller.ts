import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Public } from '#/http/auth/public.decorator';
import { ApiProblemResponse } from '#/http/problem-details';
import { RegisterUserHandler } from '#/modules/identity-access/application/commands/register-user.handler';
import { RegisterUserDto } from '#/modules/identity-access/http/dto/register-user.dto';
import { toUserResponse, UserResponse } from '#/modules/identity-access/http/dto/user.response';

@ApiTags('auth')
@Controller('auth/register')
export class RegisterController {
  constructor(private readonly registerUser: RegisterUserHandler) {}

  @Post()
  @Public()
  @UseGuards(ThrottlerGuard)
  @ApiCreatedResponse({ description: 'The new user', type: UserResponse.Output })
  @ApiProblemResponse(400, 'The request or one of its fields is not valid')
  @ApiProblemResponse(409, 'The email or the username is already in use')
  @ApiProblemResponse(429, 'Too many requests')
  async register(@Body() body: RegisterUserDto) {
    return toUserResponse(await this.registerUser.execute(body));
  }
}
