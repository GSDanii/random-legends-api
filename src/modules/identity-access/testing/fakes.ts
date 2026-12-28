import type { Clock } from '../../../building-blocks/application/clock';
import type { UnitOfWork } from '../../../building-blocks/application/unit-of-work';
import type { AppError } from '../../../building-blocks/domain/app-error';
import { err, ok, type Result } from '../../../building-blocks/domain/result';
import type { AccessTokenClaims, AccessTokenIssuer } from '../application/ports/access-token';
import type { CurrentUser, CurrentUserFinder } from '../application/ports/current-user.finder';
import type { PasswordHasher } from '../application/ports/password-hasher';
import type { RefreshTokenGenerator } from '../application/ports/refresh-token-generator';
import type { SessionRepository } from '../application/ports/session.repository';
import type { UserRepository } from '../application/ports/user.repository';
import { emailTaken, usernameTaken } from '../domain/errors';
import { RefreshToken, type RefreshTokenState } from '../domain/refresh-token';
import { Session, type SessionState } from '../domain/session';
import { User, type UserState } from '../domain/user';

export class InMemoryStore {
  users = new Map<string, UserState>();
  sessions = new Map<string, SessionState>();
  refreshTokens = new Map<string, RefreshTokenState>();

  snapshot(): () => void {
    const { users, sessions, refreshTokens } = this;
    const copies = [new Map(users), new Map(sessions), new Map(refreshTokens)] as const;
    return () => {
      [this.users, this.sessions, this.refreshTokens] = copies;
    };
  }
}

/** Discards the writes of a failed result, as the real transaction does. */
export class InMemoryUnitOfWork implements UnitOfWork {
  constructor(private readonly store: InMemoryStore) {}

  async run<T, E>(work: () => Promise<Result<T, E>>): Promise<Result<T, E>> {
    const rollback = this.store.snapshot();
    const result = await work();
    if (!result.ok) rollback();
    return result;
  }
}

export class InMemoryUsers implements UserRepository {
  constructor(private readonly store: InMemoryStore) {}

  add(user: User): Promise<Result<void, AppError>> {
    const state = user.toState();
    for (const other of this.store.users.values()) {
      if (other.email === state.email) return Promise.resolve(err(emailTaken));
      if (other.username.toLowerCase() === state.username.toLowerCase()) {
        return Promise.resolve(err(usernameTaken));
      }
    }
    this.store.users.set(state.id, state);
    return Promise.resolve(ok(undefined));
  }

  findByEmail(email: string): Promise<User | undefined> {
    const state = [...this.store.users.values()].find((user) => user.email === email);
    return Promise.resolve(state && User.rehydrate(state));
  }

  findById(id: string): Promise<User | undefined> {
    const state = this.store.users.get(id);
    return Promise.resolve(state && User.rehydrate(state));
  }
}

export class InMemoryCurrentUsers implements CurrentUserFinder {
  constructor(private readonly store: InMemoryStore) {}

  findById(id: string): Promise<CurrentUser | undefined> {
    const state = this.store.users.get(id);
    if (!state) return Promise.resolve(undefined);
    const { email, username, role, createdAt } = state;
    return Promise.resolve({ id, email, username, role, createdAt });
  }
}

export class InMemorySessions implements SessionRepository {
  constructor(private readonly store: InMemoryStore) {}

  add(session: Session): Promise<void> {
    this.store.sessions.set(session.id, session.toState());
    return Promise.resolve();
  }

  addRefreshToken(refreshToken: RefreshToken): Promise<void> {
    const state = refreshToken.toState();
    this.store.refreshTokens.set(state.tokenHash, state);
    return Promise.resolve();
  }

  findById(id: string): Promise<Session | undefined> {
    const state = this.store.sessions.get(id);
    return Promise.resolve(state && Session.rehydrate(state));
  }

  async lockByRefreshTokenHash(tokenHash: string) {
    const token = this.store.refreshTokens.get(tokenHash);
    const session = token && (await this.findById(token.sessionId));
    return token && session && { session, refreshToken: RefreshToken.rehydrate(token) };
  }

  saveRevocation(session: Session): Promise<void> {
    return this.add(session);
  }

  saveConsumption(refreshToken: RefreshToken): Promise<void> {
    return this.addRefreshToken(refreshToken);
  }
}

export class FakePasswordHasher implements PasswordHasher {
  readonly verified: string[] = [];

  hash(password: string): Promise<string> {
    return Promise.resolve(`hashed:${password}`);
  }

  verify(hash: string, password: string): Promise<boolean> {
    this.verified.push(hash);
    return Promise.resolve(hash === `hashed:${password}`);
  }
}

export class FakeRefreshTokens implements RefreshTokenGenerator {
  private count = 0;

  generate(): { token: string; hash: string } {
    this.count += 1;
    const token = `refresh-${this.count}`;
    return { token, hash: this.hash(token) };
  }

  hash(token: string): string {
    return `hash-of-${token}`;
  }
}

export class FakeAccessTokens implements AccessTokenIssuer {
  issue({ userId, sessionId, role }: AccessTokenClaims) {
    return Promise.resolve({ token: `${userId}|${sessionId}|${role}`, expiresIn: 900 });
  }
}

export class FakeClock implements Clock {
  private current = new Date('2026-01-01T00:00:00.000Z');

  now(): Date {
    return this.current;
  }

  advanceDays(days: number): void {
    this.current = new Date(this.current.getTime() + days * 24 * 60 * 60 * 1000);
  }
}
