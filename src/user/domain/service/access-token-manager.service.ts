import type { UserRole } from '#user/domain/enum/user-role.enum';

export interface AccessTokenClaims {
  readonly userId: string;
  readonly sessionId: string;
  readonly role: UserRole;
}

export abstract class AccessTokenManager {
  abstract issue(claims: AccessTokenClaims): Promise<{ token: string; expiresIn: number }>;
  /** Resolves to null for any token that must not be trusted. */
  abstract verify(token: string): Promise<AccessTokenClaims | null>;
}
