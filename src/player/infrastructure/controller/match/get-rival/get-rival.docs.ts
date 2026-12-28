import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { RivalResponse } from '#player/infrastructure/controller/match/get-rival/get-rival.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const GetRivalDocs = () =>
  applyDecorators(
    ApiTags('player'),
    ApiBearerAuth(),
    ApiOkResponse({
      description: 'A player of a match of the linked account',
      type: RivalResponse,
    }),
    ApiProblemResponse(401, 'A valid access token is required'),
    ApiProblemResponse(
      404,
      'No Riot account is linked, the user has no such match, or it has no such player',
    ),
    ApiProblemResponse(503, 'Riot is not available'),
  );
