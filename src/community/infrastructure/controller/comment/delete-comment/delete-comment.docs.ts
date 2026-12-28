import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const DeleteCommentDocs = () =>
  applyDecorators(
    ApiTags('comments'),
    ApiBearerAuth(),
    ApiNoContentResponse({ description: 'The comment is gone' }),
    ApiProblemResponse(401, 'A valid access token is required'),
    ApiProblemResponse(403, 'Only the author or an administrator can delete the comment'),
    ApiProblemResponse(404, 'The comment does not exist'),
  );
