import { randomUUID } from 'node:crypto';
import type { Session } from './session';

const LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

export interface RefreshTokenState {
  readonly id: string;
  readonly sessionId: string;
  readonly tokenHash: string;
  readonly expiresAt: Date;
  readonly consumedAt: Date | null;
}

/** Single-use token of a session. Only its hash is kept. */
export class RefreshToken {
  private constructor(private state: RefreshTokenState) {}

  static issue(session: Session, tokenHash: string, now: Date): RefreshToken {
    const expiresAt = Math.min(now.getTime() + LIFETIME_MS, session.expiresAt.getTime());
    return new RefreshToken({
      id: randomUUID(),
      sessionId: session.id,
      tokenHash,
      expiresAt: new Date(expiresAt),
      consumedAt: null,
    });
  }

  static rehydrate(state: RefreshTokenState): RefreshToken {
    return new RefreshToken(state);
  }

  get isConsumed(): boolean {
    return this.state.consumedAt !== null;
  }

  isExpired(now: Date): boolean {
    return now >= this.state.expiresAt;
  }

  consume(now: Date): void {
    this.state = { ...this.state, consumedAt: now };
  }

  toState(): RefreshTokenState {
    return { ...this.state };
  }
}
