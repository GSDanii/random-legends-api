import Joi from 'joi';
import { MatchType } from '#player/domain/enum/match-type.enum';
import type { SearchMatchesRequest } from '#player/infrastructure/controller/match/search-matches/search-matches.request';

export const searchMatchesSchema = Joi.object<SearchMatchesRequest, true>({
  type: Joi.string()
    .valid(...Object.values(MatchType))
    .default(MatchType.Ranked)
    .optional(),
  page: Joi.number().integer().min(1).max(10_000).default(1).optional(),
  pageSize: Joi.number().integer().min(1).max(10).default(5).optional(),
}).prefs({ presence: 'required' });
