import { hash, verify } from '@node-rs/argon2';
import type { PasswordHasher } from '#/modules/identity-access/application/ports/password-hasher';

// The library defaults to Argon2id; its algorithm enum cannot be referenced with isolated modules.
const OPTIONS = { memoryCost: 19 * 1024, timeCost: 2, parallelism: 1 };

export class Argon2PasswordHasher implements PasswordHasher {
  hash(password: string): Promise<string> {
    return hash(password, OPTIONS);
  }

  verify(passwordHash: string, password: string): Promise<boolean> {
    return verify(passwordHash, password);
  }
}
