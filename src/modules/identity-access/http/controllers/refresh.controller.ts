import { Body, Controller, Header, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Public } from '#/http/auth/public.decorator';
import { ApiProblemResponse } from '#/http/problem-details';
import { RefreshSessionHandler } from '#/modules/identity-access/application/commands/refresh-session.handler';
import { RefreshDto } from '#/modules/identity-access/http/dto/refresh.dto';
import {
  TokensResponse,
  toTokensResponse,
} from '#/modules/identity-access/http/dto/tokens.response';

@ApiTags('auth')
@Controller('auth/refresh')
export class RefreshController {
  constructor(private readonly refreshSession: RefreshSessionHandler) {}

  @Post()
  @Public()
  @UseGuards(ThrottlerGuard)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ description: 'A new pair of tokens', type: TokensResponse.Output })
  @ApiProblemResponse(400, 'The request is not valid')
  @ApiProblemResponse(401, 'The refresh token is unknown, expired, revoked or already used')
  @ApiProblemResponse(429, 'Too many requests')
  async refresh(@Body() body: RefreshDto) {
    return toTokensResponse(await this.refreshSession.execute(body));
  }
}
