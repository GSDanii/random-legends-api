import Joi from 'joi';
import type { RefreshSessionRequest } from '#user/infrastructure/controller/auth/refresh-session/refresh-session.request';

export const refreshSessionSchema = Joi.object<RefreshSessionRequest, true>({
  refreshToken: Joi.string().allow(''),
}).prefs({ presence: 'required' });
