import type { QueryHandler } from '#/building-blocks/application/query-handler';
import { UnauthenticatedError } from '#/building-blocks/domain/app-error';
import type {
  CurrentUser,
  CurrentUserFinder,
} from '#/modules/identity-access/application/ports/current-user.finder';

export interface GetCurrentUserQuery {
  readonly userId: string;
}

export class GetCurrentUserHandler implements QueryHandler<GetCurrentUserQuery, CurrentUser> {
  constructor(private readonly users: CurrentUserFinder) {}

  async execute({ userId }: GetCurrentUserQuery): Promise<CurrentUser> {
    const user = await this.users.findById(userId);
    if (!user) throw new UnauthenticatedError();
    return user;
  }
}
