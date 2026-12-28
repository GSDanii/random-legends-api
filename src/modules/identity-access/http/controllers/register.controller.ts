import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AppErrorException } from '../../../../http/app-error.exception';
import { Public } from '../../../../http/auth/public.decorator';
import { ApiProblemResponse } from '../../../../http/problem-details';
import { RegisterUserHandler } from '../../application/commands/register-user.handler';
import { RegisterUserDto } from '../dto/register-user.dto';
import { toUserResponse, UserResponse } from '../dto/user.response';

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
    const result = await this.registerUser.execute(body);
    if (!result.ok) throw new AppErrorException(result.error);
    return toUserResponse(result.value);
  }
}
