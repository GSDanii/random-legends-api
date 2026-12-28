import { applyDecorators } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ChampionRotationResponse } from '#champion/infrastructure/controller/rotation/get-champion-rotation/get-champion-rotation.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const GetChampionRotationDocs = () =>
  applyDecorators(
    ApiTags('champions'),
    ApiOkResponse({
      description: 'The free champions of the week, sorted by name',
      type: ChampionRotationResponse,
    }),
    ApiProblemResponse(503, 'Riot is not available, or the catalog is not ready'),
  );
