import { GetRandomBuildController } from '#champion/infrastructure/controller/build/get-random-build/get-random-build.controller';
import { GetChampionController } from '#champion/infrastructure/controller/champion/get-champion/get-champion.controller';
import { SearchChampionsController } from '#champion/infrastructure/controller/champion/search-champions/search-champions.controller';
import { AddFavouriteChampionController } from '#champion/infrastructure/controller/favourite-champion/add-favourite-champion/add-favourite-champion.controller';
import { RemoveFavouriteChampionController } from '#champion/infrastructure/controller/favourite-champion/remove-favourite-champion/remove-favourite-champion.controller';
import { SearchFavouriteChampionsController } from '#champion/infrastructure/controller/favourite-champion/search-favourite-champions/search-favourite-champions.controller';
import { GetChampionRotationController } from '#champion/infrastructure/controller/rotation/get-champion-rotation/get-champion-rotation.controller';

export const controllers = [
  SearchChampionsController,
  GetChampionController,
  GetRandomBuildController,
  GetChampionRotationController,
  SearchFavouriteChampionsController,
  AddFavouriteChampionController,
  RemoveFavouriteChampionController,
];
