import { randomUUID } from 'node:crypto';
import type { Email } from './email';
import type { UserRole } from './user-role';
import type { Username } from './username';

export interface UserState {
  readonly id: string;
  readonly email: string;
  readonly username: string;
  readonly passwordHash: string;
  readonly role: UserRole;
  readonly createdAt: Date;
}

export class User {
  private constructor(private readonly state: UserState) {}

  static create(input: {
    email: Email;
    username: Username;
    passwordHash: string;
    now: Date;
  }): User {
    return new User({
      id: randomUUID(),
      email: input.email.value,
      username: input.username.value,
      passwordHash: input.passwordHash,
      role: 'USER',
      createdAt: input.now,
    });
  }

  static rehydrate(state: UserState): User {
    return new User(state);
  }

  get id(): string {
    return this.state.id;
  }

  get passwordHash(): string {
    return this.state.passwordHash;
  }

  get role(): UserRole {
    return this.state.role;
  }

  toState(): UserState {
    return { ...this.state };
  }
}
