import { Controller, Get, Param } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { GetPostHandler } from '#community/application/post/get-post/get-post.handler';
import { GetPostQuery } from '#community/application/post/get-post/get-post.query';
import {
  PostResponse,
  toPostResponse,
} from '#community/infrastructure/controller/post/get-post/get-post.response';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

@ApiTags('posts')
@Controller('posts/:id')
export class GetPostController {
  constructor(private readonly getPost: GetPostHandler) {}

  @Get()
  @Public()
  @ApiOkResponse({
    description: 'The post',
    type: PostResponse,
  })
  @ApiProblemResponse(404, 'The post does not exist')
  async get(@Param('id') id: string) {
    return toPostResponse(await this.getPost.handle(new GetPostQuery(id)));
  }
}
