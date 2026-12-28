import { applyDecorators } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { PostResponse } from '#community/infrastructure/controller/post/get-post/get-post.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const GetPostDocs = () =>
  applyDecorators(
    ApiTags('posts'),
    ApiOkResponse({
      description: 'The post',
      type: PostResponse,
    }),
    ApiProblemResponse(404, 'The post does not exist'),
  );
