import { hash, verify } from '@node-rs/argon2';
import { PasswordHasher } from '#user/domain/service/password-hasher.service';

// The library defaults to Argon2id; its algorithm enum cannot be referenced with isolated modules.
const OPTIONS = {
  memoryCost: 19 * 1024,
  timeCost: 2,
  parallelism: 1,
};

export class Argon2PasswordHasher extends PasswordHasher {
  hash(password: string): Promise<string> {
    return hash(password, OPTIONS);
  }

  verify(passwordHash: string, password: string): Promise<boolean> {
    return verify(passwordHash, password);
  }
}
