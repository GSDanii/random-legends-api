import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { SearchPostsHandler } from '#community/application/post/search-posts/search-posts.handler';
import { SearchPostsQuery } from '#community/application/post/search-posts/search-posts.query';
import { SearchPostsRequest } from '#community/infrastructure/controller/post/search-posts/search-posts.request';
import { searchPostsSchema } from '#community/infrastructure/config/validation-schema/search-posts.schema';
import { toPostResponse } from '#community/infrastructure/controller/post/get-post/get-post.response';
import { PostPageResponse } from '#community/infrastructure/controller/post/search-posts/search-posts.response';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { decodeCursor, encodeCursor } from '#shared/infrastructure/http/cursor';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';
import { JoiRequestQueryParamValidationPipe } from '#shared/infrastructure/pipe/joi-request-query-param-validation-pipe.service';

// One name for every filter: a cursor is a position in the order of all posts.
const CURSOR_LIST = 'posts';

@ApiTags('posts')
@Controller('posts')
export class SearchPostsController {
  constructor(private readonly searchPosts: SearchPostsHandler) {}

  @Get()
  @Public()
  @ApiOkResponse({ description: 'The most recent posts first', type: PostPageResponse })
  @ApiProblemResponse(400, 'A query parameter or the cursor is not valid')
  async list(
    @Query(new JoiRequestQueryParamValidationPipe(searchPostsSchema))
    { championId, cursor, limit }: SearchPostsRequest,
  ) {
    const after = decodeCursor(CURSOR_LIST, cursor);
    const { items, next } = await this.searchPosts.handle(
      new SearchPostsQuery(limit, championId, after),
    );
    return {
      items: items.map(toPostResponse),
      nextCursor: next && encodeCursor(CURSOR_LIST, next),
    };
  }
}
