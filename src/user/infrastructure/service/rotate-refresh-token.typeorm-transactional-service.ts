import type { DataSource } from 'typeorm';
import { RefreshToken } from '#user/domain/entity/refresh-token.entity';
import { Session } from '#user/domain/entity/session.entity';
import { User } from '#user/domain/entity/user.entity';
import {
  type RotatedSession,
  RotateRefreshTokenTransactionalService,
} from '#user/domain/service/rotate-refresh-token.transactional-service';

export class RotateRefreshTokenTypeOrmTransactionalService extends RotateRefreshTokenTransactionalService {
  constructor(private readonly dataSource: DataSource) {
    super();
  }

  execute(tokenHash: string, nextHash: string, now: Date): Promise<RotatedSession | null> {
    return this.dataSource.transaction(async (manager) => {
      const tokens = manager.getRepository(RefreshToken);
      const sessions = manager.getRepository(Session);
      const owner = await tokens.findOneBy({ tokenHash });
      if (!owner) return null;

      const session = await sessions.findOne({
        where: { id: owner.sessionId },
        lock: { mode: 'pessimistic_write' },
      });
      // Read again: whoever held the lock may have consumed the token in the meantime.
      const refreshToken = await tokens.findOneBy({ tokenHash });
      if (!session || !refreshToken) return null;
      const user = await manager.getRepository(User).findOneBy({ id: session.userId });
      if (!user) return null;

      const next = session.rotate(refreshToken, nextHash, now);
      if (!next) {
        await sessions.update({ id: session.id }, { revokedAt: session.revokedAt });
        return null;
      }
      await tokens.update({ id: refreshToken.id }, { consumedAt: refreshToken.consumedAt });
      await tokens.insert(next);
      return { session, user };
    });
  }
}
