import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '#/http/auth/public.decorator';
import { decodeCursor, encodeCursor } from '#/http/cursor';
import { ApiProblemResponse } from '#/http/problem-details';
import { ListCommentsHandler } from '#/modules/community/application/queries/list-comments.handler';
import {
  CommentPageResponse,
  toCommentResponse,
} from '#/modules/community/http/dto/comment.response';
import { ListCommentsDto } from '#/modules/community/http/dto/list-comments.dto';

@ApiTags('comments')
@Controller('posts/:id/comments')
export class ListCommentsController {
  constructor(private readonly listComments: ListCommentsHandler) {}

  @Get()
  @Public()
  @ApiOkResponse({ description: 'The oldest comments first', type: CommentPageResponse.Output })
  @ApiProblemResponse(400, 'A query parameter or the cursor is not valid')
  @ApiProblemResponse(404, 'The post does not exist')
  async list(@Param('id') postId: string, @Query() { cursor, limit }: ListCommentsDto) {
    // One list per post. A UUID is the same post in either case.
    const cursorList = `comments:${postId.toLowerCase()}`;
    const after = decodeCursor(cursorList, cursor);
    const { items, next } = await this.listComments.execute({ postId, after, limit });
    return {
      items: items.map(toCommentResponse),
      nextCursor: next && encodeCursor(cursorList, next),
    };
  }
}
