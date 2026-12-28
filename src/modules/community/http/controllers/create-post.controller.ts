import { Body, Controller, Post, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { type AuthenticatedUser, CurrentUser } from '#/http/auth/current-user.decorator';
import { ApiProblemResponse } from '#/http/problem-details';
import { CreatePostHandler } from '#/modules/community/application/commands/create-post.handler';
import { CreatedResponse } from '#/modules/community/http/dto/created.response';
import { PostDto } from '#/modules/community/http/dto/post.dto';

@ApiTags('posts')
@ApiBearerAuth()
@Controller('posts')
export class CreatePostController {
  constructor(private readonly createPost: CreatePostHandler) {}

  @Post()
  @ApiCreatedResponse({ description: 'The id of the new post', type: CreatedResponse.Output })
  @ApiProblemResponse(400, 'The request, the champion or an item is not valid')
  @ApiProblemResponse(401, 'A valid access token is required')
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() content: PostDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { id } = await this.createPost.execute({ authorId: user.userId, content });
    response.location(`/api/v1/posts/${id}`);
    return { id };
  }
}
