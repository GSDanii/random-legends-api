import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { CreatedResponse } from '#community/infrastructure/controller/created.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const CreatePostDocs = () =>
  applyDecorators(
    ApiTags('posts'),
    ApiBearerAuth(),
    ApiCreatedResponse({
      description: 'The id of the new post',
      type: CreatedResponse,
    }),
    ApiProblemResponse(400, 'The request, the champion or an item is not valid'),
    ApiProblemResponse(401, 'A valid access token is required'),
  );
