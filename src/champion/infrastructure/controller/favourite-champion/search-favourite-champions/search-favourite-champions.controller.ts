import { Controller, Get, Query } from '@nestjs/common';
import { SearchFavouriteChampionsHandler } from '#champion/application/favourite-champion/search-favourite-champions/search-favourite-champions.handler';
import { SearchFavouriteChampionsQuery } from '#champion/application/favourite-champion/search-favourite-champions/search-favourite-champions.query';
import { SearchFavouriteChampionsRequest } from '#champion/infrastructure/controller/favourite-champion/search-favourite-champions/search-favourite-champions.request';
import { searchFavouriteChampionsSchema } from '#champion/infrastructure/config/validation-schema/search-favourite-champions.schema';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { JoiRequestQueryParamValidationPipe } from '#shared/infrastructure/pipe/joi-request-query-param-validation-pipe.service';
import { SearchFavouriteChampionsDocs } from './search-favourite-champions.docs';

@Controller('users/me/favourite-champions')
export class SearchFavouriteChampionsController {
  constructor(private readonly handler: SearchFavouriteChampionsHandler) {}

  @Get()
  @SearchFavouriteChampionsDocs()
  async searchFavouriteChampions(
    @CurrentUser() user: AuthenticatedUser,
    @Query(
      new JoiRequestQueryParamValidationPipe(searchFavouriteChampionsSchema),
    )
    query: SearchFavouriteChampionsRequest,
  ) {
    const { items, total } = await this.handler.handle(
      new SearchFavouriteChampionsQuery(
        user.userId,
        query.page,
        query.pageSize,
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
