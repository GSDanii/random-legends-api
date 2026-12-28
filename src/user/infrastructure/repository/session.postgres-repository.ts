import type { DataSource } from 'typeorm';
import { Session } from '#user/domain/entity/session.entity';
import { SessionRepository } from '#user/domain/repository/session.repository';

export class SessionPostgresRepository extends SessionRepository {
  constructor(private readonly dataSource: DataSource) {
    super();
  }

  get(id: string): Promise<Session | null> {
    return this.dataSource.getRepository(Session).findOneBy({ id });
  }

  async updateRevocation({ id, revokedAt }: Session): Promise<void> {
    await this.dataSource.getRepository(Session).update({ id }, { revokedAt });
  }
}
