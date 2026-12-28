import { Body, Controller, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { CreateCommentHandler } from '#community/application/comment/create-comment/create-comment.handler';
import { CreateCommentCommand } from '#community/application/comment/create-comment/create-comment.command';
import { CreateCommentRequest } from '#community/infrastructure/controller/comment/create-comment/create-comment.request';
import { createCommentSchema } from '#community/infrastructure/config/validation-schema/create-comment.schema';
import { CreatedResponse } from '#community/infrastructure/controller/created.response';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';
import { JoiRequestBodyValidationPipe } from '#shared/infrastructure/pipe/joi-request-body-validation-pipe.service';

@ApiTags('comments')
@ApiBearerAuth()
@Controller('posts/:id/comments')
export class CreateCommentController {
  constructor(private readonly createComment: CreateCommentHandler) {}

  @Post()
  @ApiCreatedResponse({
    description: 'The id of the new comment',
    type: CreatedResponse,
  })
  @ApiProblemResponse(400, 'The request is not valid')
  @ApiProblemResponse(401, 'A valid access token is required')
  @ApiProblemResponse(404, 'The post does not exist')
  @ApiProblemResponse(409, 'The post was deleted while commenting')
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') postId: string,
    @Body(new JoiRequestBodyValidationPipe(createCommentSchema)) { body }: CreateCommentRequest,
  ) {
    return await this.createComment.handle(new CreateCommentCommand(postId, user.userId, body));
  }
}
