import type { UserRepository } from '#user/domain/repository/user.repository';

export class UserGetter {
  constructor(private readonly users: UserRepository) {}

  getUsernames(ids: readonly string[]): Promise<ReadonlyMap<string, string>> {
    return this.users.getUsernames(ids);
  }
}
