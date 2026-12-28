import { AppError } from '#/building-blocks/domain/app-error';

export class InvalidEmailError extends AppError {
  constructor() {
    super('validation', 'invalid_email', 'The email address is not valid');
  }
}

export class InvalidUsernameError extends AppError {
  constructor() {
    super(
      'validation',
      'invalid_username',
      'The username must be 3 to 20 letters, digits or underscores',
    );
  }
}

export class InvalidPasswordError extends AppError {
  constructor() {
    super('validation', 'invalid_password', 'The password must be 12 to 128 characters long');
  }
}

export class EmailTakenError extends AppError {
  constructor() {
    super('conflict', 'email_taken', 'The email address is already registered');
  }
}

export class UsernameTakenError extends AppError {
  constructor() {
    super('conflict', 'username_taken', 'The username is already taken');
  }
}

export class InvalidCredentialsError extends AppError {
  constructor() {
    super('unauthorized', 'invalid_credentials', 'Invalid email or password');
  }
}

export class InvalidRefreshTokenError extends AppError {
  constructor() {
    super('unauthorized', 'invalid_refresh_token', 'The refresh token is not valid');
  }
}

export class UserNotFoundError extends AppError {
  constructor() {
    super('not-found', 'user_not_found', 'No user has that email address');
  }
}
