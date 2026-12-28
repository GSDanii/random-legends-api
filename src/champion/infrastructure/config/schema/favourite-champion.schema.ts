import { EntitySchema } from 'typeorm';
import { FavouriteChampion } from '#champion/domain/entity/favourite-champion.entity';

export const favouriteChampionSchema = new EntitySchema<FavouriteChampion>({
  name: 'FavouriteChampion',
  target: FavouriteChampion,
  tableName: 'favourite_champions',
  columns: {
    userId: {
      name: 'user_id',
      type: 'uuid',
      primary: true,
    },
    championId: {
      name: 'champion_id',
      type: 'text',
      primary: true,
    },
    createdAt: {
      name: 'created_at',
      type: 'timestamptz',
    },
  },
});
