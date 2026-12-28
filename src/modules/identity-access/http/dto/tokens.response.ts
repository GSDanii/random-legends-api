import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import type { AuthTokens } from '#/modules/identity-access/application/auth-tokens';

export class TokensResponse extends createZodDto(
  z.object({
    accessToken: z.string(),
    refreshToken: z.string(),
    tokenType: z.literal('Bearer'),
    expiresIn: z.number().int(),
  }),
) {}

export function toTokensResponse({ accessToken, refreshToken, expiresIn }: AuthTokens) {
  return { accessToken, refreshToken, tokenType: 'Bearer' as const, expiresIn };
}
