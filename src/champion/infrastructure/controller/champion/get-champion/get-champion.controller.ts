import { Controller, Get, Param } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { GetChampionHandler } from '#champion/application/champion/get-champion/get-champion.handler';
import { GetChampionQuery } from '#champion/application/champion/get-champion/get-champion.query';
import { ChampionResponse } from '#champion/infrastructure/controller/champion/get-champion/get-champion.response';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

@ApiTags('champions')
@Controller('champions/:id')
export class GetChampionController {
  constructor(private readonly getChampion: GetChampionHandler) {}

  @Get()
  @Public()
  @ApiOkResponse({
    description: 'The champion',
    type: ChampionResponse,
  })
  @ApiProblemResponse(404, 'The champion does not exist')
  async get(@Param('id') id: string) {
    return await this.getChampion.handle(new GetChampionQuery(id));
  }
}
