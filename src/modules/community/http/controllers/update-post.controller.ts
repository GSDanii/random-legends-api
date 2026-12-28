import { Body, Controller, HttpCode, Param, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { type AuthenticatedUser, CurrentUser } from '#/http/auth/current-user.decorator';
import { ApiProblemResponse } from '#/http/problem-details';
import { UpdatePostHandler } from '#/modules/community/application/commands/update-post.handler';
import { PostDto } from '#/modules/community/http/dto/post.dto';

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
    @Body() content: PostDto,
  ): Promise<void> {
    await this.updatePost.execute({ id, actor: user, content });
  }
}
