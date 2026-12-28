import type { RefreshToken } from '#user/domain/entity/refresh-token.entity';
import type { Session } from '#user/domain/entity/session.entity';

export abstract class CreateSessionTransactionalService {
  /** Saves a new session and its first refresh token in one transaction. */
  abstract execute(session: Session, refreshToken: RefreshToken): Promise<void>;
}
