import type { DataSource } from 'typeorm';
import { Session } from '#user/domain/entity/session.entity';
import type { SessionRepository } from '#user/domain/repository/session.repository';

export class SessionPostgresRepository implements SessionRepository {
  constructor(private readonly dataSource: DataSource) {}

  async get(id: string): Promise<Session | null> {
    return await this.dataSource.getRepository(Session).findOneBy({ id });
  }

  async updateRevocation({ id, revokedAt }: Session): Promise<void> {
    await this.dataSource.getRepository(Session).update({ id }, { revokedAt });
  }
}
