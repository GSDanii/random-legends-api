import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '#/http/auth/public.decorator';
import { decodeCursor, encodeCursor } from '#/http/cursor';
import { ApiProblemResponse } from '#/http/problem-details';
import { ListPostsHandler } from '#/modules/community/application/queries/list-posts.handler';
import { ListPostsDto } from '#/modules/community/http/dto/list-posts.dto';
import { PostPageResponse, toPostResponse } from '#/modules/community/http/dto/post.response';

// One name for every filter: a cursor is a position in the order of all posts.
const CURSOR_LIST = 'posts';

@ApiTags('posts')
@Controller('posts')
export class ListPostsController {
  constructor(private readonly listPosts: ListPostsHandler) {}

  @Get()
  @Public()
  @ApiOkResponse({ description: 'The most recent posts first', type: PostPageResponse.Output })
  @ApiProblemResponse(400, 'A query parameter or the cursor is not valid')
  async list(@Query() { championId, cursor, limit }: ListPostsDto) {
    const after = decodeCursor(CURSOR_LIST, cursor);
    const { items, next } = await this.listPosts.execute({ championId, after, limit });
    return {
      items: items.map(toPostResponse),
      nextCursor: next && encodeCursor(CURSOR_LIST, next),
    };
  }
}
