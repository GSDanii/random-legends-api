import { Controller, Get, Param } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AppErrorException } from '../../../../http/app-error.exception';
import { Public } from '../../../../http/auth/public.decorator';
import { ApiProblemResponse } from '../../../../http/problem-details';
import { GetChampionHandler } from '../../application/queries/get-champion.handler';
import { ChampionResponse } from '../dto/champion.response';

@ApiTags('champions')
@Controller('champions/:id')
export class GetChampionController {
  constructor(private readonly getChampion: GetChampionHandler) {}

  @Get()
  @Public()
  @ApiOkResponse({ description: 'The champion', type: ChampionResponse.Output })
  @ApiProblemResponse(404, 'The champion does not exist')
  async get(@Param('id') id: string) {
    const result = await this.getChampion.execute({ id });
    if (!result.ok) throw new AppErrorException(result.error);
    return result.value;
  }
}
