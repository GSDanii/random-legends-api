import { randomUUID } from 'node:crypto';
import { RefreshToken } from './refresh-token.entity';

const LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;

export class Session {
  private _revokedAt: Date | null;

  private constructor(
    readonly id: string,
    readonly userId: string,
    readonly createdAt: Date,
    readonly expiresAt: Date,
    revokedAt: Date | null,
  ) {
    this._revokedAt = revokedAt;
  }

  static create(userId: string, now: Date): Session {
    const expiresAt = new Date(now.getTime() + LIFETIME_MS);
    return new Session(randomUUID(), userId, now, expiresAt, null);
  }

  get revokedAt(): Date | null {
    return this._revokedAt;
  }

  // TypeORM writes it when it reads a row.
  private set revokedAt(revokedAt: Date | null) {
    this._revokedAt = revokedAt;
  }

  isActive(now: Date): boolean {
    return this.revokedAt === null && now < this.expiresAt;
  }

  revoke(now: Date): void {
    this.revokedAt = this.revokedAt ?? now;
  }

  /**
   * Spends one of its tokens and issues the next one. Returns null when the token cannot be used,
   * and using it a second time revokes the session.
   */
  rotate(refreshToken: RefreshToken, nextHash: string, now: Date): RefreshToken | null {
    if (refreshToken.isExpired(now) || !this.isActive(now)) return null;
    if (refreshToken.isConsumed) {
      this.revoke(now);
      return null;
    }
    refreshToken.consume(now);
    return RefreshToken.issue(this, nextHash, now);
  }
}
