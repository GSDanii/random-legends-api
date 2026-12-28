import { JwtService } from '@nestjs/jwt';
import Joi from 'joi';
import { UserRole } from '#user/domain/enum/user-role.enum';
import {
  type AccessTokenClaims,
  AccessTokenManager,
} from '#user/domain/service/access-token-manager.service';
import { isUuid } from '#shared/domain/lib/is-uuid';

const LIFETIME_SECONDS = 15 * 60;
const ALGORITHM = 'HS256';

interface Payload {
  sub: string;
  sid: string;
  role: UserRole;
  exp: number;
}

const uuid = () =>
  Joi.string().custom((value: string, helpers) =>
    isUuid(value) ? value : helpers.error('any.invalid'),
  );

const payloadSchema = Joi.object<Payload, true>({
  sub: uuid(),
  sid: uuid(),
  role: Joi.string().valid(...Object.values(UserRole)),
  exp: Joi.number(),
}).prefs({
  presence: 'required',
  convert: false,
  stripUnknown: true,
});

export class JwtAccessTokenManager extends AccessTokenManager {
  private readonly jwt: JwtService;

  constructor(settings: { secret: string; issuer: string; audience: string }) {
    super();
    const { secret, issuer, audience } = settings;
    this.jwt = new JwtService({
      secret,
      signOptions: {
        algorithm: ALGORITHM,
        expiresIn: LIFETIME_SECONDS,
        issuer,
        audience,
      },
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

  async verify(token: string): Promise<AccessTokenClaims | null> {
    let decoded: object;
    try {
      decoded = await this.jwt.verifyAsync(token);
    } catch {
      return null;
    }
    const payload = payloadSchema.validate(decoded);
    if (payload.error) return null;
    const { sub, sid, role } = payload.value;
    return {
      userId: sub,
      sessionId: sid,
      role,
    };
  }
}
