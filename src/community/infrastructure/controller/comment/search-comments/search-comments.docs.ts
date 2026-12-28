import { applyDecorators } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CommentPageResponse } from '#community/infrastructure/controller/comment/search-comments/search-comments.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const SearchCommentsDocs = () =>
  applyDecorators(
    ApiTags('comments'),
    ApiOkResponse({
      description: 'The oldest comments first',
      type: CommentPageResponse,
    }),
    ApiProblemResponse(400, 'A query parameter or the cursor is not valid'),
    ApiProblemResponse(404, 'The post does not exist'),
  );
