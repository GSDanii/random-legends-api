import type { Session } from '#user/domain/entity/session.entity';
import type { User } from '#user/domain/entity/user.entity';

export interface RotatedSession {
  readonly session: Session;
  readonly user: User;
}

export abstract class RotateRefreshTokenTransactionalService {
  abstract execute(tokenHash: string, nextHash: string, now: Date): Promise<RotatedSession | null>;
}
