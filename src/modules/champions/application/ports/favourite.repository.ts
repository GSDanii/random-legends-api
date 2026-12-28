import type { AppError } from '../../../../building-blocks/domain/app-error';
import type { Result } from '../../../../building-blocks/domain/result';

export interface Favourite {
  readonly userId: string;
  readonly championId: string;
  readonly createdAt: Date;
}

export interface FavouriteRepository {
  /**
   * Keeps the existing one when the champion already is a favourite.
   * Fails when the champion or the user does not exist.
   */
  add(favourite: Favourite): Promise<Result<void, AppError>>;
  remove(userId: string, championId: string): Promise<void>;
}
