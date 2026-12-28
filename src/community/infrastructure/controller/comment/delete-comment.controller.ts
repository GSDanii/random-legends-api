import { Controller, Delete, HttpCode, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { DeleteCommentHandler } from '#community/application/comment/delete-comment/delete-comment.handler';
import { DeleteCommentCommand } from '#community/application/comment/delete-comment/delete-comment.command';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

@ApiTags('comments')
@ApiBearerAuth()
@Controller('comments/:id')
export class DeleteCommentController {
  constructor(private readonly deleteComment: DeleteCommentHandler) {}

  @Delete()
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'The comment is gone' })
  @ApiProblemResponse(401, 'A valid access token is required')
  @ApiProblemResponse(403, 'Only the author or an administrator can delete the comment')
  @ApiProblemResponse(404, 'The comment does not exist')
  async remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string): Promise<void> {
    await this.deleteComment.handle(new DeleteCommentCommand(id, user));
  }
}
