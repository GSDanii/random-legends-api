import { type DataSource, In, Raw } from 'typeorm';
import { User } from '#user/domain/entity/user.entity';
import type { UserRepository } from '#user/domain/repository/user.repository';

export class UserPostgresRepository implements UserRepository {
  constructor(private readonly dataSource: DataSource) {}

  async get(id: string): Promise<User | null> {
    return await this.users.findOneBy({ id });
  }

  async getByEmail(email: string): Promise<User | null> {
    return await this.users.findOneBy({ email });
  }

  async existsByEmail(email: string): Promise<boolean> {
    return await this.users.existsBy({ email });
  }

  async existsByUsername(username: string): Promise<boolean> {
    return await this.users.existsBy({
      username: Raw((column) => `lower(${column}) = lower(:username)`, { username }),
    });
  }

  async getUsernames(ids: readonly string[]): Promise<ReadonlyMap<string, string>> {
    const users = await this.users.find({
      select: {
        id: true,
        username: true,
      },
      where: { id: In([...ids]) },
    });
    return new Map(users.map(({ id, username }) => [id, username]));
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
