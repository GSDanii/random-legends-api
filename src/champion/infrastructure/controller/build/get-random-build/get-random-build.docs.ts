import { applyDecorators } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { RandomBuildResponse } from '#champion/infrastructure/controller/build/get-random-build/get-random-build.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const GetRandomBuildDocs = () =>
  applyDecorators(
    ApiTags('builds'),
    ApiOkResponse({
      description: 'A champion, boots and five different legendary items',
      type: RandomBuildResponse,
    }),
    ApiProblemResponse(400, 'A query parameter is not valid'),
    ApiProblemResponse(503, 'The catalog does not have enough data for a build yet'),
  );
