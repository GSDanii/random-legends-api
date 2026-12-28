import Joi from 'joi';
import type { LoginRequest } from '#user/infrastructure/controller/auth/login/login.request';

export const loginSchema = Joi.object<LoginRequest, true>({
  email: Joi.string().allow(''),
  password: Joi.string().allow(''),
}).prefs({ presence: 'required' });
