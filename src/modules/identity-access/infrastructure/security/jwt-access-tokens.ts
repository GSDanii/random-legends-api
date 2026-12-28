import { JwtService } from '@nestjs/jwt';
import { z } from 'zod';
import type {
  AccessTokenClaims,
  AccessTokenIssuer,
  AccessTokenVerifier,
} from '#/modules/identity-access/application/ports/access-token';
import { USER_ROLES } from '#/modules/identity-access/domain/user-role';

const LIFETIME_SECONDS = 15 * 60;
const ALGORITHM = 'HS256';

const payloadSchema = z.object({
  sub: z.uuid(),
  sid: z.uuid(),
  role: z.enum(USER_ROLES),
  exp: z.number(),
});

export class JwtAccessTokens implements AccessTokenIssuer, AccessTokenVerifier {
  private readonly jwt: JwtService;

  constructor(settings: { secret: string; issuer: string; audience: string }) {
    const { secret, issuer, audience } = settings;
    this.jwt = new JwtService({
      secret,
      signOptions: { algorithm: ALGORITHM, expiresIn: LIFETIME_SECONDS, issuer, audience },
      verifyOptions: { algorithms: [ALGORITHM], issuer, audience },
    });
  }

  async issue(claims: AccessTokenClaims): Promise<{ token: string; expiresIn: number }> {
    const token = await this.jwt.signAsync({
      sub: claims.userId,
      sid: claims.sessionId,
      role: claims.role,
    });
    return { token, expiresIn: LIFETIME_SECONDS };
  }

  async verify(token: string): Promise<AccessTokenClaims | undefined> {
    let decoded: object;
    try {
      decoded = await this.jwt.verifyAsync(token);
    } catch {
      return undefined;
    }
    const payload = payloadSchema.safeParse(decoded);
    if (!payload.success) return undefined;
    const { sub, sid, role } = payload.data;
    return { userId: sub, sessionId: sid, role };
  }
}
