import { QueryFailedError } from 'typeorm';
import { z } from 'zod';
import { type AppError, unauthenticated } from '../../../../building-blocks/domain/app-error';
import { err, ok, type Result } from '../../../../building-blocks/domain/result';
import type { TypeOrmUnitOfWork } from '../../../../building-blocks/infrastructure/typeorm-unit-of-work';
import type { Favourite, FavouriteRepository } from '../../application/ports/favourite.repository';
import { championNotFound } from '../../domain/errors';

const foreignKeyViolationSchema = z.object({ code: z.literal('23503'), constraint: z.string() });

const ERROR_BY_CONSTRAINT: Partial<Record<string, AppError>> = {
  favourite_champions_champion_id_fkey: championNotFound,
  // The token is still valid, but its user is gone.
  favourite_champions_user_id_fkey: unauthenticated,
};

export class TypeOrmFavouriteRepository implements FavouriteRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async add({ userId, championId, createdAt }: Favourite): Promise<Result<void, AppError>> {
    try {
      await this.unitOfWork.manager.query(
        `INSERT INTO favourite_champions (user_id, champion_id, created_at)
         VALUES ($1, $2, $3) ON CONFLICT (user_id, champion_id) DO NOTHING`,
        [userId, championId, createdAt],
      );
      return ok(undefined);
    } catch (error) {
      const missing = missingReference(error);
      if (!missing) throw error;
      return err(missing);
    }
  }

  async remove(userId: string, championId: string): Promise<void> {
    await this.unitOfWork.manager.query(
      `DELETE FROM favourite_champions WHERE user_id = $1 AND champion_id = $2`,
      [userId, championId],
    );
  }
}

function missingReference(error: unknown): AppError | undefined {
  if (!(error instanceof QueryFailedError)) return undefined;
  const violation = foreignKeyViolationSchema.safeParse(error.driverError);
  return violation.success ? ERROR_BY_CONSTRAINT[violation.data.constraint] : undefined;
}
