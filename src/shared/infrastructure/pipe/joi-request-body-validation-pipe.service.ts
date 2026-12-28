import type { PipeTransform } from '@nestjs/common';
import type Joi from 'joi';
import { validateRequest } from './validate-request';

export class JoiRequestBodyValidationPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: Joi.ObjectSchema<T>) {}

  transform(body: unknown): T {
    // Without a body there is nothing to validate, so it is read as an empty one.
    return validateRequest(this.schema, body ?? {}, false);
  }
}
