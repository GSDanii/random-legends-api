import type { AppError } from '../../../building-blocks/domain/app-error';
import { err, ok, type Result } from '../../../building-blocks/domain/result';
import { invalidPassword } from './errors';

const MIN_LENGTH = 12;
const MAX_LENGTH = 128;

export class PlainPassword {
  // A private field stays out of JSON and of inspected objects.
  readonly #value: string;

  private constructor(value: string) {
    this.#value = value;
  }

  static create(input: string): Result<PlainPassword, AppError> {
    // Counted in code points, so an emoji is one character.
    const { length } = Array.from(input);
    if (length < MIN_LENGTH || length > MAX_LENGTH) return err(invalidPassword);
    return ok(new PlainPassword(input));
  }

  reveal(): string {
    return this.#value;
  }
}
