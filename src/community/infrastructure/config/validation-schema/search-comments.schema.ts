import Joi from 'joi';
import type { SearchCommentsRequest } from '#community/infrastructure/controller/comment/search-comments/search-comments.request';
import { cursorPageKeys } from '#shared/infrastructure/http/cursor';

export const searchCommentsSchema = Joi.object<SearchCommentsRequest, true>(cursorPageKeys).prefs({
  presence: 'required',
});
