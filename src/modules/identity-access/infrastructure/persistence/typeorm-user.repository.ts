import type { AppError } from '#/building-blocks/domain/app-error';
import type { TypeOrmUnitOfWork } from '#/building-blocks/infrastructure/typeorm-unit-of-work';
import { translateViolation } from '#/building-blocks/infrastructure/postgres-errors';
import type { UserRepository } from '#/modules/identity-access/application/ports/user.repository';
import { EmailTakenError, UsernameTakenError } from '#/modules/identity-access/domain/errors';
import { User } from '#/modules/identity-access/domain/user';
import { userSchema } from './user.orm-entity';

const ERROR_BY_CONSTRAINT = new Map<string, new () => AppError>([
  ['users_email_key', EmailTakenError],
  ['users_username_lower_key', UsernameTakenError],
]);

export class TypeOrmUserRepository implements UserRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async add(user: User): Promise<void> {
    try {
      await this.users.insert(user.toState());
    } catch (error) {
      throw translateViolation(error, ERROR_BY_CONSTRAINT);
    }
  }

  async saveRole(user: User): Promise<void> {
    await this.users.update({ id: user.id }, { role: user.role });
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const record = await this.users.findOneBy({ email });
    return record ? User.rehydrate(record) : undefined;
  }

  async findById(id: string): Promise<User | undefined> {
    const record = await this.users.findOneBy({ id });
    return record ? User.rehydrate(record) : undefined;
  }

  private get users() {
    return this.unitOfWork.manager.getRepository(userSchema);
  }
}
