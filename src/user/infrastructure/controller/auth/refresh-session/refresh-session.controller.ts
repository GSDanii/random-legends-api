import { Body, Controller, Header, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { RefreshSessionHandler } from '#user/application/auth/refresh-session/refresh-session.handler';
import { RefreshSessionCommand } from '#user/application/auth/refresh-session/refresh-session.command';
import { RefreshSessionRequest } from '#user/infrastructure/controller/auth/refresh-session/refresh-session.request';
import { refreshSessionSchema } from '#user/infrastructure/config/validation-schema/refresh-session.schema';
import {
  TokensResponse,
  toTokensResponse,
} from '#user/infrastructure/controller/auth/tokens.response';
import { JoiRequestBodyValidationPipe } from '#shared/infrastructure/pipe/joi-request-body-validation-pipe.service';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

@ApiTags('auth')
@Controller('auth/refresh')
export class RefreshSessionController {
  constructor(private readonly refreshSession: RefreshSessionHandler) {}

  @Post()
  @Public()
  @UseGuards(ThrottlerGuard)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({
    description: 'A new pair of tokens',
    type: TokensResponse,
  })
  @ApiProblemResponse(400, 'The request is not valid')
  @ApiProblemResponse(401, 'The refresh token is unknown, expired, revoked or already used')
  @ApiProblemResponse(429, 'Too many requests')
  async refresh(
    @Body(new JoiRequestBodyValidationPipe(refreshSessionSchema))
    { refreshToken }: RefreshSessionRequest,
  ) {
    return toTokensResponse(
      await this.refreshSession.handle(new RefreshSessionCommand(refreshToken)),
    );
  }
}
