import Joi from 'joi';
import type { RegisterUserRequest } from '#user/infrastructure/controller/user/register-user/register-user.request';

export const registerUserSchema = Joi.object<RegisterUserRequest, true>({
  email: Joi.string().allow(''),
  username: Joi.string().allow(''),
  password: Joi.string().allow(''),
}).prefs({ presence: 'required' });
