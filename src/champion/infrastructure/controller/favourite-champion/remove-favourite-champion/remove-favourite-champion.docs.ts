import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const RemoveFavouriteChampionDocs = () =>
  applyDecorators(
    ApiTags('favourites'),
    ApiBearerAuth(),
    ApiNoContentResponse({ description: 'The champion is not a favourite' }),
    ApiProblemResponse(401, 'A valid access token is required'),
  );
