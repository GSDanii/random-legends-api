import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const LinkRiotAccountDocs = () =>
  applyDecorators(
    ApiTags('player'),
    ApiBearerAuth(),
    ApiNoContentResponse({ description: 'The account is linked, in place of any other' }),
    ApiProblemResponse(400, 'The request or the Riot ID is not valid'),
    ApiProblemResponse(401, 'A valid access token is required'),
    ApiProblemResponse(404, 'There is no such player on that platform'),
    ApiProblemResponse(503, 'Riot is not available'),
  );
