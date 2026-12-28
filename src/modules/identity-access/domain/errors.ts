import type { AppError } from '../../../building-blocks/domain/app-error';

export const invalidEmail: AppError = {
  kind: 'validation',
  code: 'invalid_email',
  message: 'The email address is not valid',
};

export const invalidUsername: AppError = {
  kind: 'validation',
  code: 'invalid_username',
  message: 'The username must be 3 to 20 letters, digits or underscores',
};

export const invalidPassword: AppError = {
  kind: 'validation',
  code: 'invalid_password',
  message: 'The password must be 12 to 128 characters long',
};

export const emailTaken: AppError = {
  kind: 'conflict',
  code: 'email_taken',
  message: 'The email address is already registered',
};

export const usernameTaken: AppError = {
  kind: 'conflict',
  code: 'username_taken',
  message: 'The username is already taken',
};

export const invalidCredentials: AppError = {
  kind: 'unauthorized',
  code: 'invalid_credentials',
  message: 'Invalid email or password',
};

export const invalidRefreshToken: AppError = {
  kind: 'unauthorized',
  code: 'invalid_refresh_token',
  message: 'The refresh token is not valid',
};

export const unauthenticated: AppError = {
  kind: 'unauthorized',
  code: 'unauthenticated',
  message: 'A valid access token is required',
};
