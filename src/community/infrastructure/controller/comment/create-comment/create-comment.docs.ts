import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { CreatedResponse } from '#community/infrastructure/controller/created.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const CreateCommentDocs = () =>
  applyDecorators(
    ApiTags('comments'),
    ApiBearerAuth(),
    ApiCreatedResponse({
      description: 'The id of the new comment',
      type: CreatedResponse,
    }),
    ApiProblemResponse(400, 'The request is not valid'),
    ApiProblemResponse(401, 'A valid access token is required'),
    ApiProblemResponse(404, 'The post does not exist'),
    ApiProblemResponse(409, 'The post was deleted while commenting'),
  );
