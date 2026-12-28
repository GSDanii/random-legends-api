import type { UserRole } from '#/modules/identity-access/domain/user-role';

export interface AccessTokenClaims {
  readonly userId: string;
  readonly sessionId: string;
  readonly role: UserRole;
}

export interface AccessTokenIssuer {
  issue(claims: AccessTokenClaims): Promise<{ token: string; expiresIn: number }>;
}

export interface AccessTokenVerifier {
  /** Resolves to undefined for any token that must not be trusted. */
  verify(token: string): Promise<AccessTokenClaims | undefined>;
}
