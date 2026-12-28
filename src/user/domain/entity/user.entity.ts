import { randomUUID } from 'node:crypto';
import { UserRole } from '#user/domain/enum/user-role.enum';
import type { Email } from '#user/domain/value-object/email.value-object';
import type { Username } from '#user/domain/value-object/username.value-object';

/** What can be told about a user: everything but the password hash. */
export type UserProfile = Pick<User, 'id' | 'email' | 'username' | 'role' | 'createdAt'>;

export class User {
  private _role: UserRole;

  private constructor(
    readonly id: string,
    readonly email: string,
    readonly username: string,
    readonly passwordHash: string,
    role: UserRole,
    readonly createdAt: Date,
  ) {
    this._role = role;
  }

  static create(input: {
    email: Email;
    username: Username;
    passwordHash: string;
    now: Date;
  }): User {
    return new User(
      randomUUID(),
      input.email.value,
      input.username.value,
      input.passwordHash,
      UserRole.User,
      input.now,
    );
  }

  get role(): UserRole {
    return this._role;
  }

  // TypeORM writes it when it reads a row.
  private set role(role: UserRole) {
    this._role = role;
  }

  /** Nothing changes for one who already is. */
  promoteToAdmin(): void {
    this.role = UserRole.Admin;
  }

  profile(): UserProfile {
    const { id, email, username, role, createdAt } = this;
    return { id, email, username, role, createdAt };
  }
}
