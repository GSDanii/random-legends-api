import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { UserResponse } from '#user/infrastructure/controller/user/user.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const GetCurrentUserDocs = () =>
  applyDecorators(
    ApiTags('users'),
    ApiBearerAuth(),
    ApiOkResponse({
      description: 'The authenticated user',
      type: UserResponse,
    }),
    ApiProblemResponse(401, 'A valid access token is required'),
  );
