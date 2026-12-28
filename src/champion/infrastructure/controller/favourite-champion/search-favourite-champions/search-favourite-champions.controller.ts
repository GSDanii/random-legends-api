import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { SearchFavouriteChampionsHandler } from '#champion/application/favourite-champion/search-favourite-champions/search-favourite-champions.handler';
import { SearchFavouriteChampionsQuery } from '#champion/application/favourite-champion/search-favourite-champions/search-favourite-champions.query';
import { SearchFavouriteChampionsRequest } from '#champion/infrastructure/controller/favourite-champion/search-favourite-champions/search-favourite-champions.request';
import { searchFavouriteChampionsSchema } from '#champion/infrastructure/config/validation-schema/search-favourite-champions.schema';
import { ChampionPageResponse } from '#champion/infrastructure/controller/champion/search-champions/search-champions.response';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';
import { JoiRequestQueryParamValidationPipe } from '#shared/infrastructure/pipe/joi-request-query-param-validation-pipe.service';

@ApiTags('favourites')
@ApiBearerAuth()
@Controller('users/me/favourite-champions')
export class SearchFavouriteChampionsController {
  constructor(private readonly searchFavourites: SearchFavouriteChampionsHandler) {}

  @Get()
  @ApiOkResponse({
    description: 'Favourite champions, most recently added first',
    type: ChampionPageResponse,
  })
  @ApiProblemResponse(400, 'A query parameter is not valid')
  @ApiProblemResponse(401, 'A valid access token is required')
  async list(
    @CurrentUser() user: AuthenticatedUser,
    @Query(new JoiRequestQueryParamValidationPipe(searchFavouriteChampionsSchema))
    query: SearchFavouriteChampionsRequest,
  ) {
    const { items, total } = await this.searchFavourites.handle(
      new SearchFavouriteChampionsQuery(user.userId, query.page, query.pageSize),
    );
    return {
      items,
      page: query.page,
      pageSize: query.pageSize,
      total,
    };
  }
}
