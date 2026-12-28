import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const DeletePostDocs = () =>
  applyDecorators(
    ApiTags('posts'),
    ApiBearerAuth(),
    ApiNoContentResponse({ description: 'The post and its comments are gone' }),
    ApiProblemResponse(401, 'A valid access token is required'),
    ApiProblemResponse(403, 'Only the author or an administrator can delete the post'),
    ApiProblemResponse(404, 'The post does not exist'),
  );
