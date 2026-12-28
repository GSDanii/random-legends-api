import Joi from 'joi';
import { ChampionTag } from '#champion/domain/enum/champion-tag.enum';
import type { SearchChampionsRequest } from '#champion/infrastructure/controller/champion/search-champions/search-champions.request';
import { paginationKeys } from '#shared/infrastructure/config/validation-schema/pagination.schema';

export const searchChampionsSchema = Joi.object<SearchChampionsRequest, true>({
  tag: Joi.string()
    .valid(...Object.values(ChampionTag))
    .optional(),
  search: Joi.string()
    .allow('')
    .max(50)
    // PostgreSQL text cannot hold a null character.
    .custom((value: string, helpers) =>
      value.includes('\u0000') ? helpers.error('any.invalid') : value,
    )
    .optional(),
  ...paginationKeys,
}).prefs({ presence: 'required' });
