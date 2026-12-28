import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { SearchChampionsHandler } from '#champion/application/champion/search-champions/search-champions.handler';
import { SearchChampionsQuery } from '#champion/application/champion/search-champions/search-champions.query';
import { SearchChampionsRequest } from '#champion/infrastructure/controller/champion/search-champions/search-champions.request';
import { searchChampionsSchema } from '#champion/infrastructure/config/validation-schema/search-champions.schema';
import { ChampionPageResponse } from '#champion/infrastructure/controller/champion/search-champions/search-champions.response';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';
import { JoiRequestQueryParamValidationPipe } from '#shared/infrastructure/pipe/joi-request-query-param-validation-pipe.service';

@ApiTags('champions')
@Controller('champions')
export class SearchChampionsController {
  constructor(private readonly searchChampions: SearchChampionsHandler) {}

  @Get()
  @Public()
  @ApiOkResponse({
    description: 'Champions sorted by name',
    type: ChampionPageResponse,
  })
  @ApiProblemResponse(400, 'A query parameter is not valid')
  async list(
    @Query(new JoiRequestQueryParamValidationPipe(searchChampionsSchema))
    query: SearchChampionsRequest,
  ) {
    const { items, total } = await this.searchChampions.handle(
      new SearchChampionsQuery(query.page, query.pageSize, query.tag, query.search),
    );
    return {
      items,
      page: query.page,
      pageSize: query.pageSize,
      total,
    };
  }
}
