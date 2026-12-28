import type { AppError } from '../../../../building-blocks/domain/app-error';
import type { Result } from '../../../../building-blocks/domain/result';
import type { User } from '../../domain/user';

export interface UserRepository {
  /** Fails when the email or the username is already in use, ignoring case. */
  add(user: User): Promise<Result<void, AppError>>;
  findByEmail(email: string): Promise<User | undefined>;
  findById(id: string): Promise<User | undefined>;
}
