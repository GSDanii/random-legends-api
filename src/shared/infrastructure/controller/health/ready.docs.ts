import { applyDecorators } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';
import { healthSchema } from './health.schema';

export const ReadyDocs = () =>
  applyDecorators(
    ApiTags('health'),
    ApiOkResponse({
      description: 'Ready to serve requests',
      schema: healthSchema,
    }),
    ApiProblemResponse(503, 'The database is unreachable'),
  );
