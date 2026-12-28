import Joi from 'joi';
import type { SearchFavouriteChampionsRequest } from '#champion/infrastructure/controller/favourite-champion/search-favourite-champions/search-favourite-champions.request';
import { paginationKeys } from '#shared/infrastructure/config/validation-schema/pagination.schema';

export const searchFavouriteChampionsSchema = Joi.object<SearchFavouriteChampionsRequest, true>(
  paginationKeys,
).prefs({ presence: 'required' });
