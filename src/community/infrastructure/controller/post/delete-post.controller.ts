import { Controller, Delete, HttpCode, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { DeletePostHandler } from '#community/application/post/delete-post/delete-post.handler';
import { DeletePostCommand } from '#community/application/post/delete-post/delete-post.command';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

@ApiTags('posts')
@ApiBearerAuth()
@Controller('posts/:id')
export class DeletePostController {
  constructor(private readonly deletePost: DeletePostHandler) {}

  @Delete()
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'The post and its comments are gone' })
  @ApiProblemResponse(401, 'A valid access token is required')
  @ApiProblemResponse(403, 'Only the author or an administrator can delete the post')
  @ApiProblemResponse(404, 'The post does not exist')
  async remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string): Promise<void> {
    await this.deletePost.handle(new DeletePostCommand(id, user));
  }
}
