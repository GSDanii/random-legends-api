import type { RefreshToken } from '#user/domain/entity/refresh-token.entity';
import type { Session } from '#user/domain/entity/session.entity';

export abstract class CreateSessionTransactionalService {
  abstract execute(session: Session, refreshToken: RefreshToken): Promise<void>;
}
