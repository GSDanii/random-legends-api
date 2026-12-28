import type { DataSource } from 'typeorm';
import { User } from '#user/domain/entity/user.entity';
import { UserRepository } from '#user/domain/repository/user.repository';

export class UserPostgresRepository extends UserRepository {
  constructor(private readonly dataSource: DataSource) {
    super();
  }

  get(id: string): Promise<User | null> {
    return this.users.findOneBy({ id });
  }

  getByEmail(email: string): Promise<User | null> {
    return this.users.findOneBy({ email });
  }

  existsByEmail(email: string): Promise<boolean> {
    return this.users.existsBy({ email });
  }

  async existsByUsername(username: string): Promise<boolean> {
    // The expression of the unique index, so it is used.
    const rows = await this.dataSource.manager.query<unknown[]>(
      `SELECT 1 FROM users WHERE lower(username) = lower($1)`,
      [username],
    );
    return rows.length > 0;
  }

  async getUsernames(ids: readonly string[]): Promise<ReadonlyMap<string, string>> {
    const rows = await this.dataSource.manager.query<{ id: string; username: string }[]>(
      `SELECT id, username FROM users WHERE id = ANY ($1::uuid[])`,
      [ids],
    );
    return new Map(rows.map(({ id, username }) => [id, username]));
  }

  async save(user: User): Promise<void> {
    await this.users.insert(user);
  }

  async updateRole({ id, role }: User): Promise<void> {
    await this.users.update({ id }, { role });
  }

  private get users() {
    return this.dataSource.getRepository(User);
  }
}
