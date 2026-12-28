import { applyDecorators } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { PostPageResponse } from '#community/infrastructure/controller/post/search-posts/search-posts.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const SearchPostsDocs = () =>
  applyDecorators(
    ApiTags('posts'),
    ApiOkResponse({
      description: 'The most recent posts first',
      type: PostPageResponse,
    }),
    ApiProblemResponse(400, 'A query parameter or the cursor is not valid'),
  );
