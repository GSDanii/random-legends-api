import { Body, Controller, Header, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Public } from '#/http/auth/public.decorator';
import { ApiProblemResponse } from '#/http/problem-details';
import { LoginHandler } from '#/modules/identity-access/application/commands/login.handler';
import { LoginDto } from '#/modules/identity-access/http/dto/login.dto';
import {
  TokensResponse,
  toTokensResponse,
} from '#/modules/identity-access/http/dto/tokens.response';

@ApiTags('auth')
@Controller('auth/login')
export class LoginController {
  constructor(private readonly loginHandler: LoginHandler) {}

  @Post()
  @Public()
  @UseGuards(ThrottlerGuard)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ description: 'A new session', type: TokensResponse.Output })
  @ApiProblemResponse(400, 'The request is not valid')
  @ApiProblemResponse(401, 'Invalid email or password')
  @ApiProblemResponse(429, 'Too many requests')
  async login(@Body() body: LoginDto) {
    return toTokensResponse(await this.loginHandler.execute(body));
  }
}
