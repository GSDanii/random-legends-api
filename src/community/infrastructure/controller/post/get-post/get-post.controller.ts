import { Controller, Get, Param } from '@nestjs/common';
import { GetPostHandler } from '#community/application/post/get-post/get-post.handler';
import { GetPostQuery } from '#community/application/post/get-post/get-post.query';
import { toPostResponse } from '#community/infrastructure/controller/post/get-post/get-post.response';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { GetPostDocs } from './get-post.docs';

@Controller('posts/:id')
export class GetPostController {
  constructor(private readonly handler: GetPostHandler) {}

  @Get()
  @Public()
  @GetPostDocs()
  async getPost(@Param('id') id: string) {
    return toPostResponse(await this.handler.handle(new GetPostQuery(id)));
  }
}
