import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { GetChampionRotationHandler } from '#champion/application/rotation/get-champion-rotation/get-champion-rotation.handler';
import { ChampionRotationResponse } from '#champion/infrastructure/controller/rotation/get-champion-rotation/get-champion-rotation.response';
import { RiotRateLimit } from '#shared/infrastructure/config/rate-limit';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

@ApiTags('champions')
@Controller('champion-rotation')
export class GetChampionRotationController {
  constructor(private readonly getChampionRotation: GetChampionRotationHandler) {}

  @Get()
  @Public()
  @RiotRateLimit()
  @ApiOkResponse({
    description: 'The free champions of the week, sorted by name',
    type: ChampionRotationResponse,
  })
  @ApiProblemResponse(503, 'Riot is not available, or the catalog is not ready')
  async get() {
    return await this.getChampionRotation.handle();
  }
}
