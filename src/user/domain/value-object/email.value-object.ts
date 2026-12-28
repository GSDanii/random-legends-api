import { InvalidEmailException } from '#shared/domain/exception/user/invalid-email.exception';

const MAX_LENGTH = 254;
const FORMAT = /^[^\s@\p{Cc}]+@[^\s@\p{Cc}]+\.[^\s@\p{Cc}]+$/u;

export class Email {
  private constructor(readonly value: string) {}

  static parse(input: string): Email | null {
    const value = input.trim().toLowerCase();
    return value.length > MAX_LENGTH || !FORMAT.test(value) ? null : new Email(value);
  }

  static create(input: string): Email {
    const email = Email.parse(input);
    if (!email) throw new InvalidEmailException();
    return email;
  }
}
