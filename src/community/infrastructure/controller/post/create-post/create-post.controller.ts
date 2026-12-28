import { Body, Controller, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { CreatePostHandler } from '#community/application/post/create-post/create-post.handler';
import { CreatePostCommand } from '#community/application/post/create-post/create-post.command';
import { CreatePostRequest } from '#community/infrastructure/controller/post/create-post/create-post.request';
import { createPostSchema } from '#community/infrastructure/config/validation-schema/create-post.schema';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { JoiRequestBodyValidationPipe } from '#shared/infrastructure/pipe/joi-request-body-validation-pipe.service';
import { CreatePostDocs } from './create-post.docs';

@Controller('posts')
export class CreatePostController {
  constructor(private readonly handler: CreatePostHandler) {}

  @Post()
  @CreatePostDocs()
  async createPost(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new JoiRequestBodyValidationPipe(createPostSchema))
    content: CreatePostRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { id } = await this.handler.handle(
      new CreatePostCommand(user.userId, content),
    );
    response.location(`/api/v1/posts/${id}`);
    return { id };
  }
}
