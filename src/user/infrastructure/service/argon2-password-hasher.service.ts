import { hash, verify } from '@node-rs/argon2';
import type { PasswordHasher } from '#user/domain/service/password-hasher.service';

// The library defaults to Argon2id; its algorithm enum cannot be referenced with isolated modules.
const OPTIONS = {
  memoryCost: 19 * 1024,
  timeCost: 2,
  parallelism: 1,
};

export class Argon2PasswordHasher implements PasswordHasher {
  async hash(password: string): Promise<string> {
    return await hash(password, OPTIONS);
  }

  async verify(passwordHash: string, password: string): Promise<boolean> {
    return await verify(passwordHash, password);
  }
}
