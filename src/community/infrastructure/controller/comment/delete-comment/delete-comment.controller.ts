import { Controller, Delete, HttpCode, Param } from '@nestjs/common';
import { DeleteCommentHandler } from '#community/application/comment/delete-comment/delete-comment.handler';
import { DeleteCommentCommand } from '#community/application/comment/delete-comment/delete-comment.command';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { DeleteCommentDocs } from './delete-comment.docs';

@Controller('comments/:id')
export class DeleteCommentController {
  constructor(private readonly handler: DeleteCommentHandler) {}

  @Delete()
  @HttpCode(204)
  @DeleteCommentDocs()
  async deleteComment(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<void> {
    await this.handler.handle(new DeleteCommentCommand(id, user));
  }
}
