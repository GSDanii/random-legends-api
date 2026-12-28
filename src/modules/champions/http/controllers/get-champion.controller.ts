import { Controller, Get, Param } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '#/http/auth/public.decorator';
import { ApiProblemResponse } from '#/http/problem-details';
import { GetChampionHandler } from '#/modules/champions/application/queries/get-champion.handler';
import { ChampionResponse } from '#/modules/champions/http/dto/champion.response';

@ApiTags('champions')
@Controller('champions/:id')
export class GetChampionController {
  constructor(private readonly getChampion: GetChampionHandler) {}

  @Get()
  @Public()
  @ApiOkResponse({ description: 'The champion', type: ChampionResponse.Output })
  @ApiProblemResponse(404, 'The champion does not exist')
  async get(@Param('id') id: string) {
    return this.getChampion.execute({ id });
  }
}
