import { randomUUID } from 'node:crypto';
import type { Session } from './session.entity';

const LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

/** Single-use token of a session. Only its hash is kept. */
export class RefreshToken {
  private _consumedAt: Date | null;

  private constructor(
    readonly id: string,
    readonly sessionId: string,
    readonly tokenHash: string,
    readonly expiresAt: Date,
    consumedAt: Date | null,
  ) {
    this._consumedAt = consumedAt;
  }

  static issue(session: Session, tokenHash: string, now: Date): RefreshToken {
    const expiresAt = Math.min(now.getTime() + LIFETIME_MS, session.expiresAt.getTime());
    return new RefreshToken(randomUUID(), session.id, tokenHash, new Date(expiresAt), null);
  }

  get consumedAt(): Date | null {
    return this._consumedAt;
  }

  // TypeORM writes it when it reads a row.
  private set consumedAt(consumedAt: Date | null) {
    this._consumedAt = consumedAt;
  }

  get isConsumed(): boolean {
    return this.consumedAt !== null;
  }

  isExpired(now: Date): boolean {
    return now >= this.expiresAt;
  }

  consume(now: Date): void {
    this.consumedAt = now;
  }
}
