import { Controller, Get, Query } from '@nestjs/common';
import { SearchChampionsHandler } from '#champion/application/champion/search-champions/search-champions.handler';
import { SearchChampionsQuery } from '#champion/application/champion/search-champions/search-champions.query';
import { SearchChampionsRequest } from '#champion/infrastructure/controller/champion/search-champions/search-champions.request';
import { searchChampionsSchema } from '#champion/infrastructure/config/validation-schema/search-champions.schema';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { JoiRequestQueryParamValidationPipe } from '#shared/infrastructure/pipe/joi-request-query-param-validation-pipe.service';
import { SearchChampionsDocs } from './search-champions.docs';

@Controller('champions')
export class SearchChampionsController {
  constructor(private readonly handler: SearchChampionsHandler) {}

  @Get()
  @Public()
  @SearchChampionsDocs()
  async searchChampions(
    @Query(new JoiRequestQueryParamValidationPipe(searchChampionsSchema))
    query: SearchChampionsRequest,
  ) {
    const { items, total } = await this.handler.handle(
      new SearchChampionsQuery(
        query.page,
        query.pageSize,
        query.tag,
        query.search,
      ),
    );
    return {
      items,
      page: query.page,
      pageSize: query.pageSize,
      total,
    };
  }
}
