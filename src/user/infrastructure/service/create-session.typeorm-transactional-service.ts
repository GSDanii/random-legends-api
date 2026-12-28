import type { DataSource } from 'typeorm';
import { RefreshToken } from '#user/domain/entity/refresh-token.entity';
import { Session } from '#user/domain/entity/session.entity';
import type { CreateSessionTransactionalService } from '#user/domain/service/create-session.transactional-service';

export class CreateSessionTypeOrmTransactionalService implements CreateSessionTransactionalService {
  constructor(private readonly dataSource: DataSource) {}

  async execute(session: Session, refreshToken: RefreshToken): Promise<void> {
    return await this.dataSource.transaction(async (manager) => {
      await manager.getRepository(Session).insert(session);
      await manager.getRepository(RefreshToken).insert(refreshToken);
    });
  }
}
