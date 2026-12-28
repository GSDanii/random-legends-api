import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { LeagueResponse } from '#player/infrastructure/controller/league/get-league/get-league.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const GetLeagueDocs = () =>
  applyDecorators(
    ApiTags('player'),
    ApiBearerAuth(),
    ApiOkResponse({
      description: 'The ranked queues, empty when unranked',
      type: LeagueResponse,
    }),
    ApiProblemResponse(401, 'A valid access token is required'),
    ApiProblemResponse(404, 'No Riot account is linked'),
    ApiProblemResponse(503, 'Riot is not available'),
  );
