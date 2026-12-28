import { Body, Controller, Post, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CreatePostHandler } from '#community/application/post/create-post/create-post.handler';
import { CreatePostCommand } from '#community/application/post/create-post/create-post.command';
import { CreatePostRequest } from '#community/infrastructure/controller/post/create-post/create-post.request';
import { createPostSchema } from '#community/infrastructure/config/validation-schema/create-post.schema';
import { CreatedResponse } from '#community/infrastructure/controller/created.response';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';
import { JoiRequestBodyValidationPipe } from '#shared/infrastructure/pipe/joi-request-body-validation-pipe.service';

@ApiTags('posts')
@ApiBearerAuth()
@Controller('posts')
export class CreatePostController {
  constructor(private readonly createPost: CreatePostHandler) {}

  @Post()
  @ApiCreatedResponse({
    description: 'The id of the new post',
    type: CreatedResponse,
  })
  @ApiProblemResponse(400, 'The request, the champion or an item is not valid')
  @ApiProblemResponse(401, 'A valid access token is required')
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new JoiRequestBodyValidationPipe(createPostSchema)) content: CreatePostRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { id } = await this.createPost.handle(new CreatePostCommand(user.userId, content));
    response.location(`/api/v1/posts/${id}`);
    return { id };
  }
}
