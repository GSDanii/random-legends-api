import { applyDecorators } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ChampionResponse } from '#champion/infrastructure/controller/champion/get-champion/get-champion.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const GetChampionDocs = () =>
  applyDecorators(
    ApiTags('champions'),
    ApiOkResponse({
      description: 'The champion',
      type: ChampionResponse,
    }),
    ApiProblemResponse(404, 'The champion does not exist'),
  );
