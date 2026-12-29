import { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import { MatchViewBuilder } from '#player/application/match/match-view-builder.service';
import { Highlight } from '#player/domain/enum/highlight.enum';
import { MatchType } from '#player/domain/enum/match-type.enum';
import { MatchHistory } from '#player/domain/service/match-history.service';
import { RiotAccountGetter } from '#player/domain/service/riot-account-getter.service';
import type { MatchParticipant } from '#player/domain/value-object/finished-match.value-object';
import { RiotAccountNotLinkedException } from '#shared/domain/exception/player/riot-account-not-linked.exception';
import { RiotUnavailableException } from '#shared/domain/exception/riot/riot-unavailable.exception';
import { getAFinishedMatch, getAParticipant, getARiotAccount } from '#test/entity-factory';
import { CatalogMockRepository } from '#test/mocks/champion/catalog.mock-repository';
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
  const flash = {
    id: 4,
    name: 'Flash',
    imageUrl: 'f',
  };
  const picture = (id: number) => ({
    id,
    name: `Rune ${id}`,
    imageUrl: `r${id}`,
  });
  const finished = (id: string, ...participants: Partial<MatchParticipant>[]) =>
    getAFinishedMatch({
      id,
      participants: participants.map((overrides) => getAParticipant(overrides)),
    });
  let accounts: RiotAccountMockRepository;
  let players: RiotPlayerMockRepository;
  let catalog: CatalogMockRepository;
  let handler: SearchMatchesHandler;
  const search = () => handler.handle(new SearchMatchesQuery('user-1', MatchType.Ranked, 3, 5));
  const riotHas = (...ids: string[]) => {
    players.getMatchIds.mockResolvedValue(ids);
  };
  const riotServes = (load: (id: string) => ReturnType<typeof getAFinishedMatch> | null) => {
    players.getFinishedMatch.mockImplementation((_player: object, id: string) =>
      Promise.resolve(load(id)),
    );
  };

  beforeEach(() => {
    accounts = new RiotAccountMockRepository();
    accounts.get.mockResolvedValue(account);
    players = new RiotPlayerMockRepository();
    riotServes((id) => finished(id, {}));
    catalog = new CatalogMockRepository();
    catalog.getChampionsByKeys.mockResolvedValue(new Map([[103, ahri]]));
    catalog.getItemPictures.mockResolvedValue(new Map([[1001, boots]]));
    catalog.getSpellPictures.mockResolvedValue(new Map([[4, flash]]));
    catalog.getRunePictures.mockResolvedValue(new Map([8112, 8300].map((id) => [id, picture(id)])));
    handler = new SearchMatchesHandler(
      new RiotAccountGetter(accounts),
      new MatchHistory(players),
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

  it('answers in the order of Riot', async () => {
    riotHas('second', 'first');

    const found = await search();

    expect(found.map(({ id }) => id)).toEqual(['second', 'first']);
    expect(JSON.stringify(found)).not.toContain('puuid');
  });

  it('describes the champions once, with null for an unknown one', async () => {
    riotHas('known', 'unknown');
    const teammate = {
      number: 2,
      puuid: 'puuid-2',
      riotId: null,
      kills: 7,
      assists: 1,
      damage: 10_000,
      gold: 9_000,
      visionScore: 10,
    };
    riotServes((id) => finished(id, { championKey: id === 'known' ? 103 : 999 }, teammate));

    const found = await search();

    expect(catalog.getChampionsByKeys.mock.calls).toEqual([[[103, 999]]]);
    expect(catalog.getItemPictures.mock.calls).toEqual([[[1001]]]);
    expect(catalog.getSpellPictures.mock.calls).toEqual([[[4]]]);
    expect(catalog.getRunePictures).toHaveBeenCalledTimes(1);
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
      level: 18,
      spells: [flash],
      runes: null,
      damage: 20_000,
      gold: 12_000,
      visionScore: 20,
      largestMultiKill: 1,
      killParticipation: 0.5,
      highlights: ['damage', 'gold', 'assists', 'vision'],
      lineup: [
        {
          number: 1,
          team: 100,
          riotId: {
            gameName: 'Faker',
            tagLine: 'KR1',
          },
          champion: {
            id: 'Ahri',
            name: 'Ahri',
            imageUrl: 'a',
          },
          isOwner: true,
        },
        {
          number: 2,
          team: 100,
          riotId: null,
          champion: {
            id: 'Ahri',
            name: 'Ahri',
            imageUrl: 'a',
          },
          isOwner: false,
        },
      ],
    });
    expect(found[1]?.champion).toBeNull();
  });

  it('shows the keystone and the secondary tree', async () => {
    riotHas('M1');
    riotServes((id) =>
      finished(id, {
        runes: {
          primary: {
            style: 8100,
            selections: [8112, 8139],
          },
          secondary: {
            style: 8300,
            selections: [8304],
          },
        },
      }),
    );

    const [match] = await search();

    expect(match?.runes).toEqual({
      keystone: picture(8112),
      secondary: picture(8300),
    });
    expect(catalog.getRunePictures.mock.calls).toEqual([[[8112, 8300]]]);
  });

  it('puts everyone in the lineup, marks the owner and leaves hidden players unnamed', async () => {
    riotHas('M1');
    riotServes((id) =>
      finished(
        id,
        {
          number: 1,
          puuid: 'puuid-9',
          riotId: null,
        },
        { number: 2 },
      ),
    );

    const [match] = await search();

    expect(match?.lineup.map(({ number, isOwner, riotId }) => [number, isOwner, riotId])).toEqual([
      [1, false, null],
      [
        2,
        true,
        {
          gameName: 'Faker',
          tagLine: 'KR1',
        },
      ],
    ]);
    expect(JSON.stringify(match)).not.toContain('puuid');
  });

  it.each([
    [
      'the share of the kills of the team',
      {
        kills: 3,
        assists: 2,
      },
      0.5,
    ],
    [
      'no share when the team killed nobody',
      {
        kills: 0,
        assists: 0,
      },
      null,
    ],
  ])('answers %s', async (_case, own, share) => {
    riotHas('M1');
    riotServes((id) =>
      finished(
        id,
        own,
        {
          number: 2,
          puuid: 'puuid-2',
          kills: own.kills === 0 ? 0 : 7,
        },
        {
          number: 3,
          puuid: 'puuid-3',
          team: 200,
          kills: 30,
        },
      ),
    );

    const [match] = await search();

    expect(match?.killParticipation).toBe(share);
  });

  it('keeps the own matches where the game hid the user', async () => {
    riotHas('M1');
    riotServes((id) => finished(id, { riotId: null }));

    await expect(search()).resolves.toMatchObject([{ id: 'M1' }]);
  });

  it('highlights only the sole best of the match', async () => {
    riotHas('M1');
    riotServes((id) =>
      finished(
        id,
        {
          damage: 30_000,
          gold: 12_000,
          kills: 9,
          assists: 0,
          visionScore: 50,
        },
        {
          number: 2,
          puuid: 'puuid-2',
          team: 200,
          damage: 10_000,
          gold: 12_000,
          kills: 2,
          assists: 0,
          visionScore: null,
        },
      ),
    );

    const [match] = await search();

    // Gold is tied, nobody assisted and the vision of one player is unknown.
    expect(match?.highlights).toEqual([Highlight.Damage, Highlight.Kills]);
  });

  it('highlights nothing in a remake', async () => {
    riotHas('M1');
    riotServes((id) => finished(id, { remake: true }));

    const [match] = await search();

    expect(match?.highlights).toEqual([]);
  });

  it('leaves out custom games, matches that are gone and matches of others', async () => {
    riotHas('custom', 'gone', 'foreign');
    riotServes((id) => {
      if (id === 'gone') return null;
      return id === 'custom'
        ? getAFinishedMatch({ queueId: 0 })
        : finished(id, { puuid: 'puuid-9' });
    });

    await expect(search()).resolves.toEqual([]);
  });

  it('waits for the others before answering that one failed', async () => {
    riotHas('broken', 'slow');
    let served = false;
    players.getFinishedMatch.mockImplementation(async (_player: object, id: string) => {
      if (id === 'broken') throw new RiotUnavailableException();
      await new Promise((resolve) => setTimeout(resolve, 10));
      served = true;
      return finished(id, {});
    });

    await expect(search()).rejects.toThrow(RiotUnavailableException);

    expect(served).toBe(true);
  });

  it('does not ask Riot when nothing is linked', async () => {
    accounts.get.mockResolvedValue(null);

    await expect(search()).rejects.toThrow(RiotAccountNotLinkedException);
    expect(players.getMatchIds).not.toHaveBeenCalled();
  });
});
