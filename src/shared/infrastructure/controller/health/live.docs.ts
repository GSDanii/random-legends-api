import { applyDecorators } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { healthSchema } from './health.schema';

export const LiveDocs = () =>
  applyDecorators(
    ApiTags('health'),
    ApiOkResponse({
      description: 'The process is running',
      schema: healthSchema,
    }),
  );
