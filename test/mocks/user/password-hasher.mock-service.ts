import type { PasswordHasher } from '#user/domain/service/password-hasher.service';

export class PasswordHasherMockService implements PasswordHasher {
  hash = jest.fn();
  verify = jest.fn();
}
