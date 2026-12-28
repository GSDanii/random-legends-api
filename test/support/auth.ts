import type { NestExpressApplication } from '@nestjs/platform-express';
import Joi from 'joi';
import request from 'supertest';
import { DataSource } from 'typeorm';

export const PASSWORD = 'correct-horse-battery';

interface Tokens {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: 900;
}

// Unknown fields are rejected, so nothing extra can come with the tokens.
const tokensSchema = Joi.object<Tokens, true>({
  accessToken: Joi.string(),
  refreshToken: Joi.string(),
  tokenType: Joi.string().valid('Bearer'),
  expiresIn: Joi.number().valid(900),
}).prefs({ presence: 'required', convert: false });

export function authClient(app: NestExpressApplication) {
  const server = () => request(app.getHttpServer());
  const post = (path: string, body: object) => server().post(`/api/v1/auth/${path}`).send(body);
  const bearer = (token: string) => `Bearer ${token}`;

  return {
    register: (email: string, username: string, password = PASSWORD) =>
      post('register', { email, username, password }),
    login: (email: string, password = PASSWORD) => post('login', { email, password }),
    refresh: (refreshToken: string) => post('refresh', { refreshToken }),
    post,
    logout: (accessToken: string) =>
      server().post('/api/v1/auth/logout').set('Authorization', bearer(accessToken)),
    me: (accessToken: string) =>
      server().get('/api/v1/users/me').set('Authorization', bearer(accessToken)),
  };
}

export const tokensFrom = (body: unknown): Tokens => Joi.attempt(body, tokensSchema.required());

/** Registers `<username>@example.com` with that role and logs it in. */
export async function signUp(app: NestExpressApplication, username: string, role = 'USER') {
  const auth = authClient(app);
  const email = `${username}@example.com`;
  await auth.register(email, username).expect(201);
  await app.get(DataSource).query('UPDATE users SET role = $2 WHERE email = $1', [email, role]);
  const response = await auth.login(email).expect(200);
  return tokensFrom(response.body);
}
