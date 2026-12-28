import type { TypeOrmUnitOfWork } from '#/building-blocks/infrastructure/typeorm-unit-of-work';
import type {
  CurrentUser,
  CurrentUserFinder,
} from '#/modules/identity-access/application/ports/current-user.finder';
import { userSchema } from './user.orm-entity';

export class TypeOrmCurrentUserFinder implements CurrentUserFinder {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async findById(id: string): Promise<CurrentUser | undefined> {
    const user = await this.unitOfWork.manager.getRepository(userSchema).findOne({
      select: { id: true, email: true, username: true, role: true, createdAt: true },
      where: { id },
    });
    return user ?? undefined;
  }
}
