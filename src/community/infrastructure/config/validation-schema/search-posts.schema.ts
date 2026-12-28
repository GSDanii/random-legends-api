import Joi from 'joi';
import { isChampionId } from '#community/domain/value-object/post-content.value-object';
import type { SearchPostsRequest } from '#community/infrastructure/controller/post/search-posts/search-posts.request';
import { cursorPageKeys } from '#shared/infrastructure/http/cursor';

export const searchPostsSchema = Joi.object<SearchPostsRequest, true>({
  championId: Joi.string()
    .custom((value: string, helpers) =>
      isChampionId(value) ? value : helpers.error('any.invalid'),
    )
    .optional(),
  ...cursorPageKeys,
}).prefs({ presence: 'required' });
