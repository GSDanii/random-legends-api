import Joi from 'joi';
import type { CreateCommentRequest } from '#community/infrastructure/controller/comment/create-comment/create-comment.request';

export const createCommentSchema = Joi.object<CreateCommentRequest, true>({
  body: Joi.string().allow(''),
}).prefs({ presence: 'required' });
