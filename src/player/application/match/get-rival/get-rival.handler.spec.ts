import { MatchGetter } from '#player/domain/service/match-getter.service';
import { RiotAccountGetter } from '#player/domain/service/riot-account-getter.service';
import { MatchNotFoundException } from '#shared/domain/exception/player/match-not-found.exception';
import { ParticipantNotFoundException } from '#shared/domain/exception/player/participant-not-found.exception';
import { getAFinishedMatch, getARiotAccount } from '#test/entity-factory';
import { RiotAccountMockRepository } from '#test/mocks/player/riot-account.mock-repository';
import { RiotPlayerMockRepository } from '#test/mocks/player/riot-player.mock-repository';
import { GetRivalHandler } from './get-rival.handler';
import { GetRivalQuery } from './get-rival.query';

describe('GetRivalHandler', () => {
  let players: RiotPlayerMockRepository;
  let handler: GetRivalHandler;
  const getRival = (number: number) =>
    handler.handle(new GetRivalQuery('user-1', 'EUW1_1', number));

  beforeEach(() => {
    const accounts = new RiotAccountMockRepository();
    accounts.get.mockResolvedValue(getARiotAccount());
    players = new RiotPlayerMockRepository();
    players.getFinishedMatch.mockResolvedValue(getAFinishedMatch());
    players.getLeague.mockResolvedValue([]);
    handler = new GetRivalHandler(
      new MatchGetter(new RiotAccountGetter(accounts), players),
      players,
    );
  });

  it('returns the Riot ID and the league, on the platform of the user', async () => {
    await expect(getRival(2)).resolves.toEqual({
      riotId: {
        gameName: 'Rival',
        tagLine: 'EUW',
      },
      league: [],
    });

    expect(players.getLeague).toHaveBeenCalledWith({
      puuid: 'puuid-2',
      platform: 'euw1',
    });
  });

  it.each([
    ['is hidden', 3],
    ['does not exist', 11],
    ['is not a number', Number.NaN],
  ])('asks nothing about a player that %s', async (_case, number) => {
    await expect(getRival(number)).rejects.toThrow(ParticipantNotFoundException);

    expect(players.getLeague).not.toHaveBeenCalled();
  });

  it('does not reach players through a match of others', async () => {
    players.getFinishedMatch.mockResolvedValue(getAFinishedMatch({ participants: [] }));

    await expect(getRival(2)).rejects.toThrow(MatchNotFoundException);
  });
});
