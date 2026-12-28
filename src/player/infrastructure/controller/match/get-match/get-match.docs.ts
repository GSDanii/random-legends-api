import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { MatchDetailResponse } from '#player/infrastructure/controller/match/get-match/get-match.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const GetMatchDocs = () =>
  applyDecorators(
    ApiTags('player'),
    ApiBearerAuth(),
    ApiOkResponse({
      description: 'A match of the linked account, with everyone who played it',
      type: MatchDetailResponse,
    }),
    ApiProblemResponse(401, 'A valid access token is required'),
    ApiProblemResponse(404, 'No Riot account is linked, or the user has no such match'),
    ApiProblemResponse(503, 'Riot is not available'),
  );
