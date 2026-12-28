import type { Session } from '#user/domain/entity/session.entity';
import type { User } from '#user/domain/entity/user.entity';

export interface RotatedSession {
  readonly session: Session;
  readonly user: User;
}

export abstract class RotateRefreshTokenTransactionalService {
  /**
   * Applies `Session.rotate` in one transaction that locks the session, so concurrent uses of a
   * token are serialised. Returns the session and its user when the next token was issued, and null
   * otherwise. The user is read before the token is spent, so a failure to read them spends nothing.
   * It fails for no business reason, so a revocation is always committed.
   */
  abstract execute(tokenHash: string, nextHash: string, now: Date): Promise<RotatedSession | null>;
}
