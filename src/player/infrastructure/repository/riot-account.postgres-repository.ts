import type { DataSource } from 'typeorm';
import { RiotAccount } from '#player/domain/entity/riot-account.entity';
import { RiotAccountRepository } from '#player/domain/repository/riot-account.repository';

export class RiotAccountPostgresRepository extends RiotAccountRepository {
  constructor(private readonly dataSource: DataSource) {
    super();
  }

  get(userId: string): Promise<RiotAccount | null> {
    return this.dataSource.getRepository(RiotAccount).findOneBy({ userId });
  }

  async delete(userId: string): Promise<void> {
    await this.dataSource.getRepository(RiotAccount).delete({ userId });
  }
}
