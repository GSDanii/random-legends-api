import { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import { MatchViewBuilder } from '#player/application/match/match-view-builder.service';
import { MatchType } from '#player/domain/enum/match-type.enum';
import { MatchGetter } from '#player/domain/service/match-getter.service';
import { MatchHistory } from '#player/domain/service/match-history.service';
import { RiotAccountGetter } from '#player/domain/service/riot-account-getter.service';
import type { FinishedMatch } from '#player/domain/value-object/finished-match.value-object';
import { ParticipantNotFoundException } from '#shared/domain/exception/player/participant-not-found.exception';
import { getAFinishedMatch, getAParticipant, getARiotAccount } from '#test/entity-factory';
import { CatalogMockRepository } from '#test/mocks/champion/catalog.mock-repository';
import { RiotAccountMockRepository } from '#test/mocks/player/riot-account.mock-repository';
import { RiotPlayerMockRepository } from '#test/mocks/player/riot-player.mock-repository';
import { SearchRivalMatchesHandler } from './search-rival-matches.handler';
import { SearchRivalMatchesQuery } from './search-rival-matches.query';

describe('SearchRivalMatchesHandler', () => {
  let players: RiotPlayerMockRepository;
  let handler: SearchRivalMatchesHandler;
  const search = (number = 2) =>
    handler.handle(new SearchRivalMatchesQuery('user-1', 'EUW1_1', number, MatchType.Normal, 3, 5));
  const riotHas = (found: Record<string, FinishedMatch | null>) => {
    players.getMatchIds.mockResolvedValue(Object.keys(found));
    players.getFinishedMatch.mockImplementation((_player: object, id: string) =>
      Promise.resolve(id in found ? found[id] : getAFinishedMatch()),
    );
  };

  beforeEach(() => {
    const accounts = new RiotAccountMockRepository();
    accounts.get.mockResolvedValue(getARiotAccount());
    players = new RiotPlayerMockRepository();
    const catalog = new CatalogMockRepository();
    catalog.getChampionsByKeys.mockResolvedValue(new Map());
    catalog.getItemPictures.mockResolvedValue(
      new Map([
        [
          1001,
          {
            id: 1001,
            name: null,
            imageUrl: 'b',
          },
        ],
      ]),
    );
    catalog.getSpellPictures.mockResolvedValue(
      new Map([
        [
          4,
          {
            id: 4,
            name: 'Flash',
            imageUrl: 'f',
          },
        ],
      ]),
    );
    catalog.getRunePictures.mockResolvedValue(new Map());
    handler = new SearchRivalMatchesHandler(
      new MatchGetter(new RiotAccountGetter(accounts), players),
      new MatchHistory(players),
      new MatchViewBuilder(new CatalogGetter(catalog)),
    );
  });

  it('shows the matches as the rival played them', async () => {
    riotHas({ EUW1_9: getAFinishedMatch({ id: 'EUW1_9' }) });

    const found = await search();

    expect(found).toEqual([
      expect.objectContaining({
        id: 'EUW1_9',
        win: false,
      }),
    ]);
    expect(found[0]?.lineup.map(({ isOwner }) => isOwner)).toEqual([false, true, false]);
    expect(JSON.stringify(found)).not.toContain('puuid');
    expect(players.getMatchIds).toHaveBeenCalledWith(
      {
        puuid: 'puuid-2',
        platform: 'euw1',
      },
      {
        type: 'normal',
        start: 10,
        count: 5,
      },
    );
  });

  it('leaves out custom games and matches that are gone or are of others', async () => {
    riotHas({
      custom: getAFinishedMatch({ queueId: 0 }),
      gone: null,
      foreign: getAFinishedMatch({ participants: [] }),
    });

    await expect(search()).resolves.toEqual([]);
  });

  it('leaves out the matches where the game hid the rival', async () => {
    riotHas({
      hidden: getAFinishedMatch({
        id: 'hidden',
        participants: [
          getAParticipant({
            puuid: 'puuid-2',
            riotId: null,
          }),
        ],
      }),
      EUW1_9: getAFinishedMatch({ id: 'EUW1_9' }),
    });

    const found = await search();

    expect(found.map(({ id }) => id)).toEqual(['EUW1_9']);
  });

  it('asks nothing about a hidden player', async () => {
    riotHas({});

    await expect(search(3)).rejects.toThrow(ParticipantNotFoundException);

    expect(players.getMatchIds).not.toHaveBeenCalled();
  });
});
