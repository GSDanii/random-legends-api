import type { RotateRefreshTokenTransactionalService } from '#user/domain/service/rotate-refresh-token.transactional-service';

export class RotateRefreshTokenMockTransactionalService implements RotateRefreshTokenTransactionalService {
  execute = jest.fn();
}
