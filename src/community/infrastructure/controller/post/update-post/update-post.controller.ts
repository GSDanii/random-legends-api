import { Body, Controller, HttpCode, Param, Put } from '@nestjs/common';
import { UpdatePostHandler } from '#community/application/post/update-post/update-post.handler';
import { UpdatePostCommand } from '#community/application/post/update-post/update-post.command';
import { UpdatePostRequest } from '#community/infrastructure/controller/post/update-post/update-post.request';
import { updatePostSchema } from '#community/infrastructure/config/validation-schema/update-post.schema';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { JoiRequestBodyValidationPipe } from '#shared/infrastructure/pipe/joi-request-body-validation-pipe.service';
import { UpdatePostDocs } from './update-post.docs';

@Controller('posts/:id')
export class UpdatePostController {
  constructor(private readonly handler: UpdatePostHandler) {}

  @Put()
  @HttpCode(204)
  @UpdatePostDocs()
  async updatePost(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new JoiRequestBodyValidationPipe(updatePostSchema))
    content: UpdatePostRequest,
  ): Promise<void> {
    await this.handler.handle(new UpdatePostCommand(id, user, content));
  }
}
