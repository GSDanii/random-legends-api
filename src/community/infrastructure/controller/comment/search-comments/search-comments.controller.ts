import { Controller, Get, Param, Query } from '@nestjs/common';
import { SearchCommentsHandler } from '#community/application/comment/search-comments/search-comments.handler';
import { SearchCommentsQuery } from '#community/application/comment/search-comments/search-comments.query';
import { SearchCommentsRequest } from '#community/infrastructure/controller/comment/search-comments/search-comments.request';
import { searchCommentsSchema } from '#community/infrastructure/config/validation-schema/search-comments.schema';
import { toCommentResponse } from '#community/infrastructure/controller/comment/search-comments/search-comments.response';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { decodeCursor, encodeCursor } from '#shared/infrastructure/http/cursor';
import { JoiRequestQueryParamValidationPipe } from '#shared/infrastructure/pipe/joi-request-query-param-validation-pipe.service';
import { SearchCommentsDocs } from './search-comments.docs';

@Controller('posts/:id/comments')
export class SearchCommentsController {
  constructor(private readonly handler: SearchCommentsHandler) {}

  @Get()
  @Public()
  @SearchCommentsDocs()
  async searchComments(
    @Param('id') postId: string,
    @Query(new JoiRequestQueryParamValidationPipe(searchCommentsSchema))
    { cursor, limit }: SearchCommentsRequest,
  ) {
    const cursorList = `comments:${postId.toLowerCase()}`;
    const after = decodeCursor(cursorList, cursor);
    const { items, next } = await this.handler.handle(
      new SearchCommentsQuery(postId, limit, after),
    );
    return {
      items: items.map(toCommentResponse),
      nextCursor: next && encodeCursor(cursorList, next),
    };
  }
}
