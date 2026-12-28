import type { User } from '#/modules/identity-access/domain/user';

export interface UserRepository {
  /** Fails when the email or the username is already in use, ignoring case. */
  add(user: User): Promise<void>;
  saveRole(user: User): Promise<void>;
  findByEmail(email: string): Promise<User | undefined>;
  findById(id: string): Promise<User | undefined>;
}
