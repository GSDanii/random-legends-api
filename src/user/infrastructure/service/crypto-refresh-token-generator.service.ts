import { createHash, randomBytes } from 'node:crypto';
import type { RefreshTokenGenerator } from '#user/domain/service/refresh-token-generator.service';

export class CryptoRefreshTokenGenerator implements RefreshTokenGenerator {
  generate(): { token: string; hash: string } {
    const token = randomBytes(32).toString('base64url');
    return { token, hash: this.hash(token) };
  }

  hash(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
