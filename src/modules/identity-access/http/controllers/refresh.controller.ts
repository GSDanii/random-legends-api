import { Body, Controller, Header, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AppErrorException } from '../../../../http/app-error.exception';
import { Public } from '../../../../http/auth/public.decorator';
import { ApiProblemResponse } from '../../../../http/problem-details';
import { RefreshSessionHandler } from '../../application/commands/refresh-session.handler';
import { RefreshDto } from '../dto/refresh.dto';
import { TokensResponse, toTokensResponse } from '../dto/tokens.response';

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
    const result = await this.refreshSession.execute(body);
    if (!result.ok) throw new AppErrorException(result.error);
    return toTokensResponse(result.value);
  }
}
