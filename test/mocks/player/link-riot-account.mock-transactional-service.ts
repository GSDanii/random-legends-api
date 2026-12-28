import type { LinkRiotAccountTransactionalService } from '#player/domain/service/link-riot-account.transactional-service';

export class LinkRiotAccountMockTransactionalService implements LinkRiotAccountTransactionalService {
  execute = jest.fn();
}
