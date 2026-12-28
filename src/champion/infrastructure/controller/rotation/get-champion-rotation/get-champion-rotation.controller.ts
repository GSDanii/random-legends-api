import { Controller, Get } from '@nestjs/common';
import { GetChampionRotationHandler } from '#champion/application/rotation/get-champion-rotation/get-champion-rotation.handler';
import { RiotRateLimit } from '#shared/infrastructure/config/rate-limit';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { GetChampionRotationDocs } from './get-champion-rotation.docs';

@Controller('champion-rotation')
export class GetChampionRotationController {
  constructor(private readonly handler: GetChampionRotationHandler) {}

  @Get()
  @Public()
  @RiotRateLimit()
  @GetChampionRotationDocs()
  async getChampionRotation() {
    return await this.handler.handle();
  }
}
