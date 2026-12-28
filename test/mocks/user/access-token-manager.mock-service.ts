import type { AccessTokenManager } from '#user/domain/service/access-token-manager.service';

export class AccessTokenManagerMockService implements AccessTokenManager {
  issue = jest.fn();
  verify = jest.fn();
}
