import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '#/http/auth/public.decorator';
import { ApiProblemResponse } from '#/http/problem-details';
import { ListChampionsHandler } from '#/modules/champions/application/queries/list-champions.handler';
import { ChampionPageResponse } from '#/modules/champions/http/dto/champion.response';
import { ListChampionsDto } from '#/modules/champions/http/dto/list-champions.dto';

@ApiTags('champions')
@Controller('champions')
export class ListChampionsController {
  constructor(private readonly listChampions: ListChampionsHandler) {}

  @Get()
  @Public()
  @ApiOkResponse({ description: 'Champions sorted by name', type: ChampionPageResponse.Output })
  @ApiProblemResponse(400, 'A query parameter is not valid')
  async list(@Query() query: ListChampionsDto) {
    const { items, total } = await this.listChampions.execute(query);
    return { items, page: query.page, pageSize: query.pageSize, total };
  }
}
