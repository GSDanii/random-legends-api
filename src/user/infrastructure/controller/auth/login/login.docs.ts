import { applyDecorators } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { TokensResponse } from '#user/infrastructure/controller/auth/tokens.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const LoginDocs = () =>
  applyDecorators(
    ApiTags('auth'),
    ApiOkResponse({
      description: 'A new session',
      type: TokensResponse,
    }),
    ApiProblemResponse(400, 'The request is not valid'),
    ApiProblemResponse(401, 'Invalid email or password'),
    ApiProblemResponse(429, 'Too many requests'),
  );
