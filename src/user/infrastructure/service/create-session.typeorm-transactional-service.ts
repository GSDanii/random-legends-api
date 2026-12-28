import type { DataSource } from 'typeorm';
import { RefreshToken } from '#user/domain/entity/refresh-token.entity';
import { Session } from '#user/domain/entity/session.entity';
import { CreateSessionTransactionalService } from '#user/domain/service/create-session.transactional-service';

export class CreateSessionTypeOrmTransactionalService extends CreateSessionTransactionalService {
  constructor(private readonly dataSource: DataSource) {
    super();
  }

  execute(session: Session, refreshToken: RefreshToken): Promise<void> {
    return this.dataSource.transaction(async (manager) => {
      await manager.getRepository(Session).insert(session);
      await manager.getRepository(RefreshToken).insert(refreshToken);
    });
  }
}
