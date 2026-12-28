import type { TypeOrmUnitOfWork } from '#/building-blocks/infrastructure/typeorm-unit-of-work';
import type { UserDirectory } from '#/modules/identity-access/application/contracts/user-directory';

export class TypeOrmUserDirectory implements UserDirectory {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async usernames(ids: readonly string[]): Promise<ReadonlyMap<string, string>> {
    const rows = await this.unitOfWork.manager.query<{ id: string; username: string }[]>(
      `SELECT id, username FROM users WHERE id = ANY ($1::uuid[])`,
      [ids],
    );
    return new Map(rows.map(({ id, username }) => [id, username]));
  }
}
