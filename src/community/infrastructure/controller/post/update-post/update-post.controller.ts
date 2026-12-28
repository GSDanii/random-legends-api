import { Body, Controller, HttpCode, Param, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { UpdatePostHandler } from '#community/application/post/update-post/update-post.handler';
import { UpdatePostCommand } from '#community/application/post/update-post/update-post.command';
import { UpdatePostRequest } from '#community/infrastructure/controller/post/update-post/update-post.request';
import { updatePostSchema } from '#community/infrastructure/config/validation-schema/update-post.schema';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';
import { JoiRequestBodyValidationPipe } from '#shared/infrastructure/pipe/joi-request-body-validation-pipe.service';

@ApiTags('posts')
@ApiBearerAuth()
@Controller('posts/:id')
export class UpdatePostController {
  constructor(private readonly updatePost: UpdatePostHandler) {}

  @Put()
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'The post has its new content' })
  @ApiProblemResponse(400, 'The request, the champion or an item is not valid')
  @ApiProblemResponse(401, 'A valid access token is required')
  @ApiProblemResponse(403, 'Only the author can edit the post')
  @ApiProblemResponse(404, 'The post does not exist')
  async update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new JoiRequestBodyValidationPipe(updatePostSchema)) content: UpdatePostRequest,
  ): Promise<void> {
    await this.updatePost.handle(new UpdatePostCommand(id, user, content));
  }
}
