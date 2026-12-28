import { Controller, Get, Query } from '@nestjs/common';
import { SearchPostsHandler } from '#community/application/post/search-posts/search-posts.handler';
import { SearchPostsQuery } from '#community/application/post/search-posts/search-posts.query';
import { SearchPostsRequest } from '#community/infrastructure/controller/post/search-posts/search-posts.request';
import { searchPostsSchema } from '#community/infrastructure/config/validation-schema/search-posts.schema';
import { toPostResponse } from '#community/infrastructure/controller/post/get-post/get-post.response';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { decodeCursor, encodeCursor } from '#shared/infrastructure/http/cursor';
import { JoiRequestQueryParamValidationPipe } from '#shared/infrastructure/pipe/joi-request-query-param-validation-pipe.service';
import { SearchPostsDocs } from './search-posts.docs';

const CURSOR_LIST = 'posts';

@Controller('posts')
export class SearchPostsController {
  constructor(private readonly handler: SearchPostsHandler) {}

  @Get()
  @Public()
  @SearchPostsDocs()
  async searchPosts(
    @Query(new JoiRequestQueryParamValidationPipe(searchPostsSchema))
    { championId, cursor, limit }: SearchPostsRequest,
  ) {
    const after = decodeCursor(CURSOR_LIST, cursor);
    const { items, next } = await this.handler.handle(
      new SearchPostsQuery(limit, championId, after),
    );
    return {
      items: items.map(toPostResponse),
      nextCursor: next && encodeCursor(CURSOR_LIST, next),
    };
  }
}
