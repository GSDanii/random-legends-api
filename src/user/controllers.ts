import { LoginController } from '#user/infrastructure/controller/auth/login/login.controller';
import { LogoutController } from '#user/infrastructure/controller/auth/logout/logout.controller';
import { RefreshSessionController } from '#user/infrastructure/controller/auth/refresh-session/refresh-session.controller';
import { GetCurrentUserController } from '#user/infrastructure/controller/user/get-current-user/get-current-user.controller';
import { RegisterUserController } from '#user/infrastructure/controller/user/register-user/register-user.controller';

export const controllers = [
  RegisterUserController,
  LoginController,
  RefreshSessionController,
  LogoutController,
  GetCurrentUserController,
];
