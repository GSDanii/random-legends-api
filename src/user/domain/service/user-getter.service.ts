import type { UserRepository } from '#user/domain/repository/user.repository';

export class UserGetter {
  constructor(private readonly users: UserRepository) {}

  async getUsernames(ids: readonly string[]): Promise<ReadonlyMap<string, string>> {
    return await this.users.getUsernames(ids);
  }
}
