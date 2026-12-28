import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const UpdatePostDocs = () =>
  applyDecorators(
    ApiTags('posts'),
    ApiBearerAuth(),
    ApiNoContentResponse({ description: 'The post has its new content' }),
    ApiProblemResponse(400, 'The request, the champion or an item is not valid'),
    ApiProblemResponse(401, 'A valid access token is required'),
    ApiProblemResponse(403, 'Only the author can edit the post'),
    ApiProblemResponse(404, 'The post does not exist'),
  );
