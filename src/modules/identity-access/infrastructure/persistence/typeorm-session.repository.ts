import type { TypeOrmUnitOfWork } from '#/building-blocks/infrastructure/typeorm-unit-of-work';
import type { SessionRepository } from '#/modules/identity-access/application/ports/session.repository';
import { RefreshToken } from '#/modules/identity-access/domain/refresh-token';
import { Session } from '#/modules/identity-access/domain/session';
import { refreshTokenSchema } from './refresh-token.orm-entity';
import { sessionSchema } from './session.orm-entity';

export class TypeOrmSessionRepository implements SessionRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async add(session: Session): Promise<void> {
    await this.sessions.insert(session.toState());
  }

  async addRefreshToken(refreshToken: RefreshToken): Promise<void> {
    await this.refreshTokens.insert(refreshToken.toState());
  }

  async findById(id: string): Promise<Session | undefined> {
    const record = await this.sessions.findOneBy({ id });
    return record ? Session.rehydrate(record) : undefined;
  }

  async lockByRefreshTokenHash(
    tokenHash: string,
  ): Promise<{ session: Session; refreshToken: RefreshToken } | undefined> {
    const owner = await this.refreshTokens.findOneBy({ tokenHash });
    if (!owner) return undefined;

    const session = await this.sessions.findOne({
      where: { id: owner.sessionId },
      lock: { mode: 'pessimistic_write' },
    });
    // Read again: whoever held the lock may have consumed the token in the meantime.
    const refreshToken = await this.refreshTokens.findOneBy({ tokenHash });
    if (!session || !refreshToken) return undefined;

    return {
      session: Session.rehydrate(session),
      refreshToken: RefreshToken.rehydrate(refreshToken),
    };
  }

  async saveRevocation(session: Session): Promise<void> {
    const { id, revokedAt } = session.toState();
    await this.sessions.update({ id }, { revokedAt });
  }

  async saveConsumption(refreshToken: RefreshToken): Promise<void> {
    const { id, consumedAt } = refreshToken.toState();
    await this.refreshTokens.update({ id }, { consumedAt });
  }

  private get sessions() {
    return this.unitOfWork.manager.getRepository(sessionSchema);
  }

  private get refreshTokens() {
    return this.unitOfWork.manager.getRepository(refreshTokenSchema);
  }
}
