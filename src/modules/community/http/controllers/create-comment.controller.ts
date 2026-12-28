import { Body, Controller, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { type AuthenticatedUser, CurrentUser } from '#/http/auth/current-user.decorator';
import { ApiProblemResponse } from '#/http/problem-details';
import { CreateCommentHandler } from '#/modules/community/application/commands/create-comment.handler';
import { CommentDto } from '#/modules/community/http/dto/comment.dto';
import { CreatedResponse } from '#/modules/community/http/dto/created.response';

@ApiTags('comments')
@ApiBearerAuth()
@Controller('posts/:id/comments')
export class CreateCommentController {
  constructor(private readonly createComment: CreateCommentHandler) {}

  @Post()
  @ApiCreatedResponse({ description: 'The id of the new comment', type: CreatedResponse.Output })
  @ApiProblemResponse(400, 'The request is not valid')
  @ApiProblemResponse(401, 'A valid access token is required')
  @ApiProblemResponse(404, 'The post does not exist')
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') postId: string,
    @Body() { body }: CommentDto,
  ) {
    return this.createComment.execute({ postId, authorId: user.userId, body });
  }
}
