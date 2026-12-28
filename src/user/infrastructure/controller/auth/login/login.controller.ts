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
import { LoginHandler } from '#user/application/auth/login/login.handler';
import { LoginCommand } from '#user/application/auth/login/login.command';
import { LoginRequest } from '#user/infrastructure/controller/auth/login/login.request';
import { loginSchema } from '#user/infrastructure/config/validation-schema/login.schema';
import { toTokensResponse } from '#user/infrastructure/controller/auth/tokens.response';
import { JoiRequestBodyValidationPipe } from '#shared/infrastructure/pipe/joi-request-body-validation-pipe.service';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { LoginDocs } from './login.docs';

@Controller('auth/login')
export class LoginController {
  constructor(private readonly handler: LoginHandler) {}

  @Post()
  @Public()
  @UseGuards(ThrottlerGuard)
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @LoginDocs()
  async login(
    @Body(new JoiRequestBodyValidationPipe(loginSchema))
    { email, password }: LoginRequest,
  ) {
    return toTokensResponse(
      await this.handler.handle(new LoginCommand(email, password)),
    );
  }
}
