import type { AppError } from '../../../building-blocks/domain/app-error';
import { err, ok, type Result } from '../../../building-blocks/domain/result';
import { invalidUsername } from './errors';

const FORMAT = /^[A-Za-z0-9_]{3,20}$/;

export class Username {
  private constructor(readonly value: string) {}

  static create(input: string): Result<Username, AppError> {
    return FORMAT.test(input) ? ok(new Username(input)) : err(invalidUsername);
  }
}
