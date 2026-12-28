import { Controller, Get, Param } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '#/http/auth/public.decorator';
import { ApiProblemResponse } from '#/http/problem-details';
import { GetPostHandler } from '#/modules/community/application/queries/get-post.handler';
import { PostResponse, toPostResponse } from '#/modules/community/http/dto/post.response';

@ApiTags('posts')
@Controller('posts/:id')
export class GetPostController {
  constructor(private readonly getPost: GetPostHandler) {}

  @Get()
  @Public()
  @ApiOkResponse({ description: 'The post', type: PostResponse.Output })
  @ApiProblemResponse(404, 'The post does not exist')
  async get(@Param('id') id: string) {
    return toPostResponse(await this.getPost.execute({ id }));
  }
}
