import { InvalidPasswordException } from '#shared/domain/exception/user/invalid-password.exception';

const MIN_LENGTH = 12;
const MAX_LENGTH = 128;

export class PlainPassword {
  // A private field stays out of JSON and of inspected objects.
  readonly #value: string;

  private constructor(value: string) {
    this.#value = value;
  }

  /** For callers to which a password of the wrong length is not an error of its own. */
  static parse(input: string): PlainPassword | null {
    // Counted in code points, so an emoji is one character.
    const { length } = Array.from(input);
    return length < MIN_LENGTH || length > MAX_LENGTH ? null : new PlainPassword(input);
  }

  static create(input: string): PlainPassword {
    const password = PlainPassword.parse(input);
    if (!password) throw new InvalidPasswordException();
    return password;
  }

  reveal(): string {
    return this.#value;
  }
}
