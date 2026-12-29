import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { MatchPageResponse } from '#player/infrastructure/controller/match/search-matches/search-matches.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const SearchRivalMatchesDocs = () =>
  applyDecorators(
    ApiTags('player'),
    ApiBearerAuth(),
    ApiOkResponse({
      description:
        'The most recent matches first. Those where the game hid the player are left out, so a page may bring fewer than asked, or none before the end',
      type: MatchPageResponse,
    }),
    ApiProblemResponse(400, 'A query parameter is not valid'),
    ApiProblemResponse(401, 'A valid access token is required'),
    ApiProblemResponse(
      404,
      'No Riot account is linked, the user has no such match, or it has no such player',
    ),
    ApiProblemResponse(503, 'Riot is not available'),
  );
