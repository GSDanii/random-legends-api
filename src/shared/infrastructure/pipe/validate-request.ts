import type { Request } from 'express';
import type Joi from 'joi';
import { InvalidRequestException } from '#shared/domain/exception/invalid-request.exception';
import type { Json } from '#shared/infrastructure/http/json';

// The default texts of these rules quote the rejected value.
const messages = {
  'any.custom': '{{#label}} is not valid',
  'string.pattern.base': '{{#label}} has an invalid format',
  'string.pattern.name': '{{#label}} has an invalid format',
};

export function validateRequest<T>(
  schema: Joi.ObjectSchema<T>,
  value: Json | Request['query'],
  convert: boolean,
): T {
  const result = schema.validate(value, { abortEarly: false, convert, messages });
  if (!result.error) return result.value;

  const errors = result.error.details.map(({ path, message }) => ({
    path: path.join('.'),
    message,
  }));
  throw new InvalidRequestException(errors);
}
