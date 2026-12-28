import { RiotAccountGetter } from '#player/domain/service/riot-account-getter.service';
import { RiotAccountNotLinkedException } from '#shared/domain/exception/player/riot-account-not-linked.exception';
import { getARiotAccount } from '#test/entity-factory';
import { RiotAccountMockRepository } from '#test/mocks/player/riot-account.mock-repository';
import { RiotPlayerMockRepository } from '#test/mocks/player/riot-player.mock-repository';
import { GetLeagueHandler } from './get-league.handler';
import { GetLeagueQuery } from './get-league.query';

describe('GetLeagueHandler', () => {
  let accounts: RiotAccountMockRepository;
  let players: RiotPlayerMockRepository;
  let handler: GetLeagueHandler;

  beforeEach(() => {
    accounts = new RiotAccountMockRepository();
    players = new RiotPlayerMockRepository();
    handler = new GetLeagueHandler(new RiotAccountGetter(accounts), players);
  });

  it('returns the league of the linked account', async () => {
    const account = getARiotAccount();
    accounts.get.mockResolvedValue(account);
    players.getLeague.mockResolvedValue([]);

    await expect(handler.handle(new GetLeagueQuery('user-1'))).resolves.toEqual([]);

    expect(players.getLeague).toHaveBeenCalledWith(account);
  });

  it('does not ask Riot when nothing is linked', async () => {
    accounts.get.mockResolvedValue(null);

    await expect(handler.handle(new GetLeagueQuery('user-1'))).rejects.toThrow(
      RiotAccountNotLinkedException,
    );
    expect(players.getLeague).not.toHaveBeenCalled();
  });
});
