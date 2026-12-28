import { RiotAccountGetter } from '#player/domain/service/riot-account-getter.service';
import { RiotAccountNotLinkedException } from '#shared/domain/exception/player/riot-account-not-linked.exception';
import { getARiotAccount } from '#test/entity-factory';
import { RiotAccountMockRepository } from '#test/mocks/player/riot-account.mock-repository';
import { GetRiotAccountHandler } from './get-riot-account.handler';
import { GetRiotAccountQuery } from './get-riot-account.query';

describe('GetRiotAccountHandler', () => {
  let accounts: RiotAccountMockRepository;
  let handler: GetRiotAccountHandler;

  beforeEach(() => {
    accounts = new RiotAccountMockRepository();
    handler = new GetRiotAccountHandler(new RiotAccountGetter(accounts));
  });

  it('returns the account without its player id', async () => {
    accounts.get.mockResolvedValue(getARiotAccount());

    await expect(handler.handle(new GetRiotAccountQuery('user-1'))).resolves.toEqual({
      gameName: 'Faker',
      tagLine: 'KR1',
      platform: 'euw1',
      linkedAt: new Date('2026-01-01T00:00:00.000Z'),
    });
    expect(accounts.get).toHaveBeenCalledWith('user-1');
  });

  it('finds none when nothing is linked', async () => {
    accounts.get.mockResolvedValue(null);

    await expect(handler.handle(new GetRiotAccountQuery('user-1'))).rejects.toThrow(
      RiotAccountNotLinkedException,
    );
  });
});
