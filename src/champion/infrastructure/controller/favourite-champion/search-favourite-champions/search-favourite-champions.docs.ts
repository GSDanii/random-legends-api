import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ChampionPageResponse } from '#champion/infrastructure/controller/champion/search-champions/search-champions.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const SearchFavouriteChampionsDocs = () =>
  applyDecorators(
    ApiTags('favourites'),
    ApiBearerAuth(),
    ApiOkResponse({
      description: 'Favourite champions, most recently added first',
      type: ChampionPageResponse,
    }),
    ApiProblemResponse(400, 'A query parameter is not valid'),
    ApiProblemResponse(401, 'A valid access token is required'),
  );
