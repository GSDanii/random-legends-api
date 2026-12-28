import {
  Body,
  Controller,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { RefreshSessionHandler } from '#user/application/auth/refresh-session/refresh-session.handler';
import { RefreshSessionCommand } from '#user/application/auth/refresh-session/refresh-session.command';
import { RefreshSessionRequest } from '#user/infrastructure/controller/auth/refresh-session/refresh-session.request';
import { refreshSessionSchema } from '#user/infrastructure/config/validation-schema/refresh-session.schema';
import { toTokensResponse } from '#user/infrastructure/controller/auth/tokens.response';
import { JoiRequestBodyValidationPipe } from '#shared/infrastructure/pipe/joi-request-body-validation-pipe.service';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { RefreshSessionDocs } from './refresh-session.docs';

@Controller('auth/refresh')
export class RefreshSessionController {
  constructor(private readonly handler: RefreshSessionHandler) {}

  @Post()
  @Public()
  @UseGuards(ThrottlerGuard)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @RefreshSessionDocs()
  async refreshSession(
    @Body(new JoiRequestBodyValidationPipe(refreshSessionSchema))
    { refreshToken }: RefreshSessionRequest,
  ) {
    return toTokensResponse(
      await this.handler.handle(new RefreshSessionCommand(refreshToken)),
    );
  }
}
