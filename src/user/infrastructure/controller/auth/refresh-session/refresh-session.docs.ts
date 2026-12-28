import { applyDecorators } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { TokensResponse } from '#user/infrastructure/controller/auth/tokens.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const RefreshSessionDocs = () =>
  applyDecorators(
    ApiTags('auth'),
    ApiOkResponse({
      description: 'A new pair of tokens',
      type: TokensResponse,
    }),
    ApiProblemResponse(400, 'The request is not valid'),
    ApiProblemResponse(401, 'The refresh token is unknown, expired, revoked or already used'),
    ApiProblemResponse(429, 'Too many requests'),
  );
