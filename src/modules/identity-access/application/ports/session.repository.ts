import type { RefreshToken } from '#/modules/identity-access/domain/refresh-token';
import type { Session } from '#/modules/identity-access/domain/session';

export interface SessionRepository {
  add(session: Session): Promise<void>;
  addRefreshToken(refreshToken: RefreshToken): Promise<void>;
  findById(id: string): Promise<Session | undefined>;
  /**
   * Locks the session that owns the token until the transaction ends, then reads the token,
   * so concurrent uses of it are serialised. Only valid inside a unit of work.
   */
  lockByRefreshTokenHash(
    tokenHash: string,
  ): Promise<{ session: Session; refreshToken: RefreshToken } | undefined>;
  saveRevocation(session: Session): Promise<void>;
  saveConsumption(refreshToken: RefreshToken): Promise<void>;
}
