import { randomUUID } from 'node:crypto';
import type { Params } from 'nestjs-pino';
import type { Env } from '../config/env';

const SENSITIVE_KEYS = ['authorization', 'cookie', 'password', 'accessToken', 'refreshToken'];

export function loggerParams(env: Env): Params {
  return {
    pinoHttp: {
      level: env.LOG_LEVEL,
      genReqId: (_request, response) => {
        const id = randomUUID();
        response.setHeader('x-request-id', id);
        return id;
      },
      redact: [
        ...SENSITIVE_KEYS,
        ...SENSITIVE_KEYS.map((key) => `*.${key}`),
        'req.headers.authorization',
        'req.headers.cookie',
        // TypeORM attaches query values to its errors.
        'err.parameters',
        'err.driverError',
        'err.detail',
      ],
    },
  };
}
