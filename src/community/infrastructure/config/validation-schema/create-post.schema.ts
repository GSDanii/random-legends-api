import Joi from 'joi';
import type {
  CreatePostRequest,
  PostBuildRequest,
} from '#community/infrastructure/controller/post/create-post/create-post.request';

// Only the shape: lengths and the rules of a build belong to the domain, empty texts included.
export const createPostSchema = Joi.object<CreatePostRequest, true>({
  title: Joi.string().allow(''),
  body: Joi.string().allow(''),
  build: Joi.object<PostBuildRequest, true>({
    championId: Joi.string().allow(''),
    itemIds: Joi.array().items(Joi.number().integer()),
  })
    .allow(null)
    .optional(),
}).prefs({ presence: 'required' });
