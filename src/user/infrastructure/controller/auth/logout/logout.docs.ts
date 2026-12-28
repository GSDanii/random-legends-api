import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const LogoutDocs = () =>
  applyDecorators(
    ApiTags('auth'),
    ApiBearerAuth(),
    ApiNoContentResponse({ description: 'The session is revoked' }),
    ApiProblemResponse(401, 'A valid access token is required'),
  );
