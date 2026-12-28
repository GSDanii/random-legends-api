import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { SearchCommentsHandler } from '#community/application/comment/search-comments/search-comments.handler';
import { SearchCommentsQuery } from '#community/application/comment/search-comments/search-comments.query';
import { SearchCommentsRequest } from '#community/infrastructure/controller/comment/search-comments/search-comments.request';
import { searchCommentsSchema } from '#community/infrastructure/config/validation-schema/search-comments.schema';
import {
  CommentPageResponse,
  toCommentResponse,
} from '#community/infrastructure/controller/comment/search-comments/search-comments.response';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { decodeCursor, encodeCursor } from '#shared/infrastructure/http/cursor';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';
import { JoiRequestQueryParamValidationPipe } from '#shared/infrastructure/pipe/joi-request-query-param-validation-pipe.service';

@ApiTags('comments')
@Controller('posts/:id/comments')
export class SearchCommentsController {
  constructor(private readonly searchComments: SearchCommentsHandler) {}

  @Get()
  @Public()
  @ApiOkResponse({ description: 'The oldest comments first', type: CommentPageResponse })
  @ApiProblemResponse(400, 'A query parameter or the cursor is not valid')
  @ApiProblemResponse(404, 'The post does not exist')
  async list(
    @Param('id') postId: string,
    @Query(new JoiRequestQueryParamValidationPipe(searchCommentsSchema))
    { cursor, limit }: SearchCommentsRequest,
  ) {
    // One list per post. A UUID is the same post in either case.
    const cursorList = `comments:${postId.toLowerCase()}`;
    const after = decodeCursor(cursorList, cursor);
    const { items, next } = await this.searchComments.handle(
      new SearchCommentsQuery(postId, limit, after),
    );
    return {
      items: items.map(toCommentResponse),
      nextCursor: next && encodeCursor(cursorList, next),
    };
  }
}
