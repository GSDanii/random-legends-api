import { Body, Controller, Param, Post } from '@nestjs/common';
import { CreateCommentHandler } from '#community/application/comment/create-comment/create-comment.handler';
import { CreateCommentCommand } from '#community/application/comment/create-comment/create-comment.command';
import { CreateCommentRequest } from '#community/infrastructure/controller/comment/create-comment/create-comment.request';
import { createCommentSchema } from '#community/infrastructure/config/validation-schema/create-comment.schema';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { JoiRequestBodyValidationPipe } from '#shared/infrastructure/pipe/joi-request-body-validation-pipe.service';
import { CreateCommentDocs } from './create-comment.docs';

@Controller('posts/:id/comments')
export class CreateCommentController {
  constructor(private readonly handler: CreateCommentHandler) {}

  @Post()
  @CreateCommentDocs()
  async createComment(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') postId: string,
    @Body(new JoiRequestBodyValidationPipe(createCommentSchema))
    { body }: CreateCommentRequest,
  ) {
    return await this.handler.handle(
      new CreateCommentCommand(postId, user.userId, body),
    );
  }
}
