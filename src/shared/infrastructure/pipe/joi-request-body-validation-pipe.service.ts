import type { PipeTransform } from '@nestjs/common';
import type Joi from 'joi';
import type { Json } from '#shared/infrastructure/http/json';
import { validateRequest } from './validate-request';

export class JoiRequestBodyValidationPipe<T> implements PipeTransform<Json | undefined, T> {
  constructor(private readonly schema: Joi.ObjectSchema<T>) {}

  transform(body: Json | undefined): T {
    return validateRequest(this.schema, body ?? {}, false);
  }
}
