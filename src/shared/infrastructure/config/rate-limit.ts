import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ThrottlerGuard, type ThrottlerOptions } from '@nestjs/throttler';
import type { Env } from '#/config/env';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

const WINDOW_MS = 60_000;
const CALLS_RIOT = 'callsRiot';

export const RiotRateLimit = () =>
  applyDecorators(
    SetMetadata(CALLS_RIOT, true),
    UseGuards(ThrottlerGuard),
    ApiProblemResponse(429, 'Too many requests'),
  );

export function rateLimit(env: Pick<Env, 'AUTH_RATE_LIMIT' | 'RIOT_RATE_LIMIT'>): ThrottlerOptions {
  const reflector = new Reflector();
  return {
    ttl: WINDOW_MS,
    limit: (context) =>
      reflector.get<boolean | undefined>(CALLS_RIOT, context.getHandler())
        ? env.RIOT_RATE_LIMIT
        : env.AUTH_RATE_LIMIT,
  };
}
