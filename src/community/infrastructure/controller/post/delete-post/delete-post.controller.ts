import { Controller, Delete, HttpCode, Param } from '@nestjs/common';
import { DeletePostHandler } from '#community/application/post/delete-post/delete-post.handler';
import { DeletePostCommand } from '#community/application/post/delete-post/delete-post.command';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { DeletePostDocs } from './delete-post.docs';

@Controller('posts/:id')
export class DeletePostController {
  constructor(private readonly handler: DeletePostHandler) {}

  @Delete()
  @HttpCode(204)
  @DeletePostDocs()
  async deletePost(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<void> {
    await this.handler.handle(new DeletePostCommand(id, user));
  }
}
