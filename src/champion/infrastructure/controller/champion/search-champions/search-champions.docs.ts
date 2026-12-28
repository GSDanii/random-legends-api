import { applyDecorators } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ChampionPageResponse } from '#champion/infrastructure/controller/champion/search-champions/search-champions.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const SearchChampionsDocs = () =>
  applyDecorators(
    ApiTags('champions'),
    ApiOkResponse({
      description: 'Champions sorted by name',
      type: ChampionPageResponse,
    }),
    ApiProblemResponse(400, 'A query parameter is not valid'),
  );
