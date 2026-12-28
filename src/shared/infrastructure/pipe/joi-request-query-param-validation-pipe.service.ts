import type { PipeTransform } from '@nestjs/common';
import type Joi from 'joi';
import { validateRequest } from './validate-request';

export class JoiRequestQueryParamValidationPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: Joi.ObjectSchema<T>) {}

  transform(query: unknown): T {
    // Query parameters are text, so numbers are read from it.
    return validateRequest(this.schema, query, true);
  }
}
