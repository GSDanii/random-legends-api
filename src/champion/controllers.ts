import { GetRandomBuildController } from '#champion/infrastructure/controller/build/get-random-build.controller';
import { GetChampionController } from '#champion/infrastructure/controller/champion/get-champion.controller';
import { SearchChampionsController } from '#champion/infrastructure/controller/champion/search-champions.controller';
import { AddFavouriteChampionController } from '#champion/infrastructure/controller/favourite-champion/add-favourite-champion.controller';
import { RemoveFavouriteChampionController } from '#champion/infrastructure/controller/favourite-champion/remove-favourite-champion.controller';
import { SearchFavouriteChampionsController } from '#champion/infrastructure/controller/favourite-champion/search-favourite-champions.controller';

export const controllers = [
  SearchChampionsController,
  GetChampionController,
  GetRandomBuildController,
  SearchFavouriteChampionsController,
  AddFavouriteChampionController,
  RemoveFavouriteChampionController,
];
