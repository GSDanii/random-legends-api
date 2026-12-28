import type { RefreshTokenGenerator } from '#user/domain/service/refresh-token-generator.service';

export class RefreshTokenGeneratorMockService implements RefreshTokenGenerator {
  generate = jest.fn();
  hash = jest.fn();
}
