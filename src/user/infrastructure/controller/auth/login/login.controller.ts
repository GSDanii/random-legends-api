import { Body, Controller, Header, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { LoginHandler } from '#user/application/auth/login/login.handler';
import { LoginCommand } from '#user/application/auth/login/login.command';
import { LoginRequest } from '#user/infrastructure/controller/auth/login/login.request';
import { loginSchema } from '#user/infrastructure/config/validation-schema/login.schema';
import {
  TokensResponse,
  toTokensResponse,
} from '#user/infrastructure/controller/auth/tokens.response';
import { JoiRequestBodyValidationPipe } from '#shared/infrastructure/pipe/joi-request-body-validation-pipe.service';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

@ApiTags('auth')
@Controller('auth/login')
export class LoginController {
  constructor(private readonly loginHandler: LoginHandler) {}

  @Post()
  @Public()
  @UseGuards(ThrottlerGuard)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({
    description: 'A new session',
    type: TokensResponse,
  })
  @ApiProblemResponse(400, 'The request is not valid')
  @ApiProblemResponse(401, 'Invalid email or password')
  @ApiProblemResponse(429, 'Too many requests')
  async login(
    @Body(new JoiRequestBodyValidationPipe(loginSchema)) { email, password }: LoginRequest,
  ) {
    return toTokensResponse(await this.loginHandler.handle(new LoginCommand(email, password)));
  }
}
