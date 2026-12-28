import type Joi from 'joi';
import type { UpdatePostRequest } from '#community/infrastructure/controller/post/update-post/update-post.request';
import { createPostSchema } from './create-post.schema';

export const updatePostSchema: Joi.ObjectSchema<UpdatePostRequest> = createPostSchema;
