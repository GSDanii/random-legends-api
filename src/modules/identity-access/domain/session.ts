import { randomUUID } from 'node:crypto';

const LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;

export interface SessionState {
  readonly id: string;
  readonly userId: string;
  readonly createdAt: Date;
  readonly expiresAt: Date;
  readonly revokedAt: Date | null;
}

export class Session {
  private constructor(private state: SessionState) {}

  static create(userId: string, now: Date): Session {
    return new Session({
      id: randomUUID(),
      userId,
      createdAt: now,
      expiresAt: new Date(now.getTime() + LIFETIME_MS),
      revokedAt: null,
    });
  }

  static rehydrate(state: SessionState): Session {
    return new Session(state);
  }

  get id(): string {
    return this.state.id;
  }

  get userId(): string {
    return this.state.userId;
  }

  get expiresAt(): Date {
    return this.state.expiresAt;
  }

  isActive(now: Date): boolean {
    return this.state.revokedAt === null && now < this.state.expiresAt;
  }

  revoke(now: Date): void {
    this.state = { ...this.state, revokedAt: this.state.revokedAt ?? now };
  }

  toState(): SessionState {
    return { ...this.state };
  }
}
