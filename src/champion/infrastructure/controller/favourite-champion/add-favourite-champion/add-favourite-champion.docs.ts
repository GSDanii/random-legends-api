import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const AddFavouriteChampionDocs = () =>
  applyDecorators(
    ApiTags('favourites'),
    ApiBearerAuth(),
    ApiNoContentResponse({ description: 'The champion is a favourite' }),
    ApiProblemResponse(401, 'A valid access token is required'),
    ApiProblemResponse(404, 'The champion does not exist'),
  );
