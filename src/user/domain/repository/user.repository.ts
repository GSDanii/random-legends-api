import type { User } from '#user/domain/entity/user.entity';

export abstract class UserRepository {
  abstract get(id: string): Promise<User | null>;
  abstract getByEmail(email: string): Promise<User | null>;
  abstract existsByEmail(email: string): Promise<boolean>;
  /** Ignoring case. */
  abstract existsByUsername(username: string): Promise<boolean>;
  /** Usernames by user id. Unknown ids are left out. */
  abstract getUsernames(ids: readonly string[]): Promise<ReadonlyMap<string, string>>;
  abstract save(user: User): Promise<void>;
  abstract updateRole(user: User): Promise<void>;
}
