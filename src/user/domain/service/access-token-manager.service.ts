import type { UserRole } from '#user/domain/enum/user-role.enum';

export interface AccessTokenClaims {
  readonly userId: string;
  readonly sessionId: string;
  readonly role: UserRole;
}

export abstract class AccessTokenManager {
  abstract issue(claims: AccessTokenClaims): Promise<{ token: string; expiresIn: number }>;
  abstract verify(token: string): Promise<AccessTokenClaims | null>;
}
