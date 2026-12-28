import { RiotAccountMockRepository } from '#test/mocks/player/riot-account.mock-repository';
import { UnlinkRiotAccountCommand } from './unlink-riot-account.command';
import { UnlinkRiotAccountHandler } from './unlink-riot-account.handler';

describe('UnlinkRiotAccountHandler', () => {
  it('deletes the account of the user', async () => {
    const accounts = new RiotAccountMockRepository();

    await new UnlinkRiotAccountHandler(accounts).handle(new UnlinkRiotAccountCommand('user-1'));

    expect(accounts.delete).toHaveBeenCalledWith('user-1');
  });
});
