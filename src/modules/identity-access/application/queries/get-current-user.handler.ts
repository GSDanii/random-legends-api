import type { QueryHandler } from '../../../../building-blocks/application/query-handler';
import type { AppError } from '../../../../building-blocks/domain/app-error';
import { err, ok, type Result } from '../../../../building-blocks/domain/result';
import { unauthenticated } from '../../domain/errors';
import type { CurrentUser, CurrentUserFinder } from '../ports/current-user.finder';

export interface GetCurrentUserQuery {
  readonly userId: string;
}

export class GetCurrentUserHandler implements QueryHandler<
  GetCurrentUserQuery,
  Result<CurrentUser, AppError>
> {
  constructor(private readonly users: CurrentUserFinder) {}

  async execute({ userId }: GetCurrentUserQuery): Promise<Result<CurrentUser, AppError>> {
    const user = await this.users.findById(userId);
    return user ? ok(user) : err(unauthenticated);
  }
}
