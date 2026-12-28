import { InvalidPasswordException } from '#shared/domain/exception/user/invalid-password.exception';

const MIN_LENGTH = 12;
const MAX_LENGTH = 128;

export class PlainPassword {
  // A private field stays out of JSON and of inspected objects.
  readonly #value: string;

  private constructor(value: string) {
    this.#value = value;
  }

  static parse(input: string): PlainPassword | null {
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
