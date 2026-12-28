import type { DataSource } from 'typeorm';
import { RiotAccount } from '#player/domain/entity/riot-account.entity';
import type { RiotAccountRepository } from '#player/domain/repository/riot-account.repository';

export class RiotAccountPostgresRepository implements RiotAccountRepository {
  constructor(private readonly dataSource: DataSource) {}

  async get(userId: string): Promise<RiotAccount | null> {
    return await this.dataSource.getRepository(RiotAccount).findOneBy({ userId });
  }

  async delete(userId: string): Promise<void> {
    await this.dataSource.getRepository(RiotAccount).delete({ userId });
  }
}
