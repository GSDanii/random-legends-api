import { err, ok, type Result } from '../../../building-blocks/domain/result';
import type { AppError } from '../../../building-blocks/domain/app-error';
import { invalidEmail } from './errors';

const MAX_LENGTH = 254;
// Control characters are excluded: PostgreSQL cannot even store some of them.
const FORMAT = /^[^\s@\p{Cc}]+@[^\s@\p{Cc}]+\.[^\s@\p{Cc}]+$/u;

export class Email {
  private constructor(readonly value: string) {}

  static create(input: string): Result<Email, AppError> {
    const value = input.trim().toLowerCase();
    if (value.length > MAX_LENGTH || !FORMAT.test(value)) return err(invalidEmail);
    return ok(new Email(value));
  }
}
