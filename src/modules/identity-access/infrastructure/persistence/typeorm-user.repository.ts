import { QueryFailedError } from 'typeorm';
import { z } from 'zod';
import type { TypeOrmUnitOfWork } from '../../../../building-blocks/infrastructure/typeorm-unit-of-work';
import type { AppError } from '../../../../building-blocks/domain/app-error';
import { err, ok, type Result } from '../../../../building-blocks/domain/result';
import type { UserRepository } from '../../application/ports/user.repository';
import { emailTaken, usernameTaken } from '../../domain/errors';
import { User } from '../../domain/user';
import { userSchema } from './user.orm-entity';

const uniqueViolationSchema = z.object({ code: z.literal('23505'), constraint: z.string() });

const ERROR_BY_CONSTRAINT: Partial<Record<string, AppError>> = {
  users_email_key: emailTaken,
  users_username_lower_key: usernameTaken,
};

export class TypeOrmUserRepository implements UserRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async add(user: User): Promise<Result<void, AppError>> {
    try {
      await this.users.insert(user.toState());
      return ok(undefined);
    } catch (error) {
      const taken = takenBy(error);
      if (!taken) throw error;
      return err(taken);
    }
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

function takenBy(error: unknown): AppError | undefined {
  if (!(error instanceof QueryFailedError)) return undefined;
  const violation = uniqueViolationSchema.safeParse(error.driverError);
  return violation.success ? ERROR_BY_CONSTRAINT[violation.data.constraint] : undefined;
}
