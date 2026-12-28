import type { UserProfile } from '#user/domain/entity/user.entity';
import type { UserRepository } from '#user/domain/repository/user.repository';
import type { QueryHandler } from '#shared/domain/bus/query.handler';
import { UnauthenticatedException } from '#shared/domain/exception/user/unauthenticated.exception';
import type { GetCurrentUserQuery } from './get-current-user.query';

export class GetCurrentUserHandler implements QueryHandler<GetCurrentUserQuery, UserProfile> {
  constructor(private readonly users: UserRepository) {}

  async handle({ userId }: GetCurrentUserQuery): Promise<UserProfile> {
    const user = await this.users.get(userId);
    if (!user) throw new UnauthenticatedException();
    return user.toProfile();
  }
}
