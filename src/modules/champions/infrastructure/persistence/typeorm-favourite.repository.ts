import { type AppError, UnauthenticatedError } from '#/building-blocks/domain/app-error';
import { translateViolation } from '#/building-blocks/infrastructure/postgres-errors';
import type { TypeOrmUnitOfWork } from '#/building-blocks/infrastructure/typeorm-unit-of-work';
import type {
  Favourite,
  FavouriteRepository,
} from '#/modules/champions/application/ports/favourite.repository';
import { ChampionNotFoundError } from '#/modules/champions/domain/errors';

const ERROR_BY_CONSTRAINT = new Map<string, new () => AppError>([
  ['favourite_champions_champion_id_fkey', ChampionNotFoundError],
  // The token is still valid, but its user is gone.
  ['favourite_champions_user_id_fkey', UnauthenticatedError],
]);

export class TypeOrmFavouriteRepository implements FavouriteRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async add({ userId, championId, createdAt }: Favourite): Promise<void> {
    try {
      await this.unitOfWork.manager.query(
        `INSERT INTO favourite_champions (user_id, champion_id, created_at)
         VALUES ($1, $2, $3) ON CONFLICT (user_id, champion_id) DO NOTHING`,
        [userId, championId, createdAt],
      );
    } catch (error) {
      throw translateViolation(error, ERROR_BY_CONSTRAINT);
    }
  }

  async remove(userId: string, championId: string): Promise<void> {
    await this.unitOfWork.manager.query(
      `DELETE FROM favourite_champions WHERE user_id = $1 AND champion_id = $2`,
      [userId, championId],
    );
  }
}
