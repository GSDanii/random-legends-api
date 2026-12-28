import { RiotPlatform } from '#player/domain/enum/riot-platform.enum';
import { InvalidRiotIdException } from '#shared/domain/exception/player/invalid-riot-id.exception';
import { PlayerNotFoundException } from '#shared/domain/exception/player/player-not-found.exception';
import { LinkRiotAccountMockTransactionalService } from '#test/mocks/player/link-riot-account.mock-transactional-service';
import { RiotPlayerMockRepository } from '#test/mocks/player/riot-player.mock-repository';
import { LinkRiotAccountCommand } from './link-riot-account.command';
import { LinkRiotAccountHandler } from './link-riot-account.handler';

describe('LinkRiotAccountHandler', () => {
  let players: RiotPlayerMockRepository;
  let linkAccount: LinkRiotAccountMockTransactionalService;
  let handler: LinkRiotAccountHandler;
  const link = (gameName = 'hide on bush', tagLine = 'kr1') =>
    handler.handle(new LinkRiotAccountCommand('user-1', gameName, tagLine, RiotPlatform.Kr));

  beforeEach(() => {
    players = new RiotPlayerMockRepository();
    players.getAccountByRiotId.mockResolvedValue({
      puuid: 'puuid-1',
      gameName: 'Hide on bush',
      tagLine: 'KR1',
    });
    players.existsOnPlatform.mockResolvedValue(true);
    linkAccount = new LinkRiotAccountMockTransactionalService();
    handler = new LinkRiotAccountHandler(players, linkAccount);
  });

  it('links the account as Riot writes it', async () => {
    await link();

    expect(players.existsOnPlatform).toHaveBeenCalledWith({
      puuid: 'puuid-1',
      platform: 'kr',
    });
    expect(linkAccount.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user-1',
        puuid: 'puuid-1',
        gameName: 'Hide on bush',
        tagLine: 'KR1',
        platform: 'kr',
      }),
    );
  });

  it('keeps what was sent when Riot leaves the names out', async () => {
    players.getAccountByRiotId.mockResolvedValue({ puuid: 'puuid-1' });

    await link(' hide on bush ');

    expect(linkAccount.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        gameName: 'hide on bush',
        tagLine: 'kr1',
      }),
    );
  });

  it.each([
    ['Ahri', 'EUW'],
    ['페이커 선수', '한국1'],
    ['नमस्ते', 'abc12'],
    ['a'.repeat(16), 'abc'],
  ])('accepts %s#%s', async (gameName, tagLine) => {
    await link(gameName, tagLine);

    expect(linkAccount.execute).toHaveBeenCalled();
  });

  it.each([
    ['ab', 'EUW'],
    ['   ab   ', 'EUW'],
    ['a'.repeat(17), 'EUW'],
    ['Ahri', 'EU'],
    ['Ahri', 'EUW123'],
    ['Ahri', 'E W'],
    ['a/b', 'EUW'],
    ['a?b', 'EUW'],
    ['...', 'EUW'],
    ['Ahri', '../'],
  ])('rejects %s#%s without asking Riot', async (gameName, tagLine) => {
    await expect(link(gameName, tagLine)).rejects.toThrow(InvalidRiotIdException);
    expect(players.getAccountByRiotId).not.toHaveBeenCalled();
  });

  it('finds no player without an account', async () => {
    players.getAccountByRiotId.mockResolvedValue(null);

    await expect(link()).rejects.toThrow(PlayerNotFoundException);
    expect(players.existsOnPlatform).not.toHaveBeenCalled();
    expect(linkAccount.execute).not.toHaveBeenCalled();
  });

  it('finds no player who does not play on the platform', async () => {
    players.existsOnPlatform.mockResolvedValue(false);

    await expect(link()).rejects.toThrow(PlayerNotFoundException);
    expect(linkAccount.execute).not.toHaveBeenCalled();
  });
});
