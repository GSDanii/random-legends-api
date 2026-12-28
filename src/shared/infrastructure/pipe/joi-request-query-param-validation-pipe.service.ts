import type { PipeTransform } from '@nestjs/common';
import type { Request } from 'express';
import type Joi from 'joi';
import { validateRequest } from './validate-request';

export class JoiRequestQueryParamValidationPipe<T> implements PipeTransform<Request['query'], T> {
  constructor(private readonly schema: Joi.ObjectSchema<T>) {}

  transform(query: Request['query']): T {
    return validateRequest(this.schema, query, true);
  }
}
