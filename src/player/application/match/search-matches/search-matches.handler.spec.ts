import type { RiotAccount } from '#player/domain/entity/riot-account.entity';
import { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import { MatchViewBuilder } from '#player/application/match/match-view-builder.service';
import { PlayerMatch } from '#player/domain/entity/player-match.entity';
import { MatchType } from '#player/domain/enum/match-type.enum';
import { RiotAccountGetter } from '#player/domain/service/riot-account-getter.service';
import { RiotAccountNotLinkedException } from '#shared/domain/exception/player/riot-account-not-linked.exception';
import { RiotUnavailableException } from '#shared/domain/exception/riot/riot-unavailable.exception';
import { getAPlayedMatch, getARiotAccount } from '#test/entity-factory';
import { CatalogMockRepository } from '#test/mocks/champion/catalog.mock-repository';
import { PlayerMatchMockRepository } from '#test/mocks/player/player-match.mock-repository';
import { RiotAccountMockRepository } from '#test/mocks/player/riot-account.mock-repository';
import { RiotPlayerMockRepository } from '#test/mocks/player/riot-player.mock-repository';
import { SearchMatchesHandler } from './search-matches.handler';
import { SearchMatchesQuery } from './search-matches.query';

describe('SearchMatchesHandler', () => {
  const account = getARiotAccount();
  const ahri = {
    id: 'Ahri',
    name: 'Ahri',
    title: 'Fox',
    tags: [],
    imageUrl: 'a',
  };
  const boots = {
    id: 1001,
    name: null,
    imageUrl: 'b',
  };
  let accounts: RiotAccountMockRepository;
  let players: RiotPlayerMockRepository;
  let matches: PlayerMatchMockRepository;
  let catalog: CatalogMockRepository;
  let handler: SearchMatchesHandler;
  const search = () => handler.handle(new SearchMatchesQuery('user-1', MatchType.Ranked, 3, 5));
  const riotHas = (...ids: string[]) => {
    players.getMatchIds.mockResolvedValue(ids);
  };

  beforeEach(() => {
    accounts = new RiotAccountMockRepository();
    accounts.get.mockResolvedValue(account);
    players = new RiotPlayerMockRepository();
    players.getMatch.mockImplementation((_account: RiotAccount, id: string) =>
      Promise.resolve(getAPlayedMatch(id)),
    );
    matches = new PlayerMatchMockRepository();
    matches.getByIds.mockResolvedValue([]);
    catalog = new CatalogMockRepository();
    catalog.getChampionsByKeys.mockResolvedValue(new Map([[103, ahri]]));
    catalog.getItemPictures.mockResolvedValue(new Map([[1001, boots]]));
    handler = new SearchMatchesHandler(
      new RiotAccountGetter(accounts),
      players,
      matches,
      new MatchViewBuilder(new CatalogGetter(catalog)),
    );
  });

  it('asks for the page of the linked account', async () => {
    riotHas();

    await expect(search()).resolves.toEqual([]);

    expect(players.getMatchIds).toHaveBeenCalledWith(account, {
      type: 'ranked',
      start: 10,
      count: 5,
    });
  });

  it('downloads and saves only the missing ones, in the order of Riot', async () => {
    riotHas('new', 'saved');
    matches.getByIds.mockResolvedValue([PlayerMatch.create(account, getAPlayedMatch('saved'))]);

    const found = await search();

    expect(found.map(({ id }) => id)).toEqual(['new', 'saved']);
    expect(found[1]).not.toHaveProperty('puuid');
    expect(found[1]).not.toHaveProperty('userId');
    expect(matches.getByIds).toHaveBeenCalledWith(account, ['new', 'saved']);
    expect(players.getMatch.mock.calls).toEqual([[account, 'new']]);
    expect(matches.save.mock.calls).toEqual([
      [
        expect.objectContaining({
          id: 'new',
          userId: 'user-1',
          puuid: 'puuid-1',
        }),
      ],
    ]);
  });

  it('describes the champions once, with null for an unknown one', async () => {
    riotHas('known', 'unknown');
    players.getMatch.mockImplementation((_account: RiotAccount, id: string) =>
      Promise.resolve(getAPlayedMatch(id, { championKey: id === 'known' ? 103 : 999 })),
    );

    const found = await search();

    expect(catalog.getChampionsByKeys.mock.calls).toEqual([[[103, 999]]]);
    expect(found[0]).toEqual({
      id: 'known',
      champion: {
        id: 'Ahri',
        name: 'Ahri',
        imageUrl: 'a',
      },
      queueId: 420,
      position: 'MIDDLE',
      win: true,
      remake: false,
      kills: 1,
      deaths: 2,
      assists: 3,
      minions: 150,
      items: [boots],
      durationSeconds: 1800,
      startedAt: new Date('2026-01-01T00:00:00.000Z'),
    });
    expect(found[1]?.champion).toBeNull();
  });

  it('leaves out custom games, without saving them, and matches that are gone', async () => {
    riotHas('custom', 'gone');
    players.getMatch.mockImplementation((_account: RiotAccount, id: string) =>
      Promise.resolve(id === 'gone' ? null : getAPlayedMatch(id, { queueId: 0 })),
    );

    await expect(search()).resolves.toEqual([]);

    expect(matches.save).not.toHaveBeenCalled();
  });

  it('saves the others before answering that one failed', async () => {
    riotHas('broken', 'slow');
    players.getMatch.mockImplementation(async (_account: RiotAccount, id: string) => {
      if (id === 'broken') throw new RiotUnavailableException();
      await new Promise((resolve) => setTimeout(resolve, 10));
      return getAPlayedMatch(id);
    });

    await expect(search()).rejects.toThrow(RiotUnavailableException);

    expect(matches.save).toHaveBeenCalledWith(expect.objectContaining({ id: 'slow' }));
  });

  it('does not ask Riot when nothing is linked', async () => {
    accounts.get.mockResolvedValue(null);

    await expect(search()).rejects.toThrow(RiotAccountNotLinkedException);
    expect(players.getMatchIds).not.toHaveBeenCalled();
  });
});
