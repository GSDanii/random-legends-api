import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const UnlinkRiotAccountDocs = () =>
  applyDecorators(
    ApiTags('player'),
    ApiBearerAuth(),
    ApiNoContentResponse({ description: 'No account is linked' }),
    ApiProblemResponse(401, 'A valid access token is required'),
  );
