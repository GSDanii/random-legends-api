import { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import { MatchViewBuilder } from '#player/application/match/match-view-builder.service';
import { MatchGetter } from '#player/domain/service/match-getter.service';
import { RiotAccountGetter } from '#player/domain/service/riot-account-getter.service';
import { MatchNotFoundException } from '#shared/domain/exception/player/match-not-found.exception';
import { RiotAccountNotLinkedException } from '#shared/domain/exception/player/riot-account-not-linked.exception';
import {
  getAFinishedMatch,
  getAParticipant,
  getARiotAccount,
  getATeam,
} from '#test/entity-factory';
import { CatalogMockRepository } from '#test/mocks/champion/catalog.mock-repository';
import { RiotAccountMockRepository } from '#test/mocks/player/riot-account.mock-repository';
import { RiotPlayerMockRepository } from '#test/mocks/player/riot-player.mock-repository';
import { GetMatchHandler } from './get-match.handler';
import { GetMatchQuery } from './get-match.query';

describe('GetMatchHandler', () => {
  let accounts: RiotAccountMockRepository;
  let players: RiotPlayerMockRepository;
  let handler: GetMatchHandler;
  const getMatch = (matchId = 'EUW1_1') => handler.handle(new GetMatchQuery('user-1', matchId));

  const picture = (id: number) => ({
    id,
    name: `Rune ${id}`,
    imageUrl: `r${id}`,
  });

  beforeEach(() => {
    accounts = new RiotAccountMockRepository();
    accounts.get.mockResolvedValue(getARiotAccount());
    players = new RiotPlayerMockRepository();
    players.getFinishedMatch.mockResolvedValue(getAFinishedMatch());
    const catalog = new CatalogMockRepository();
    catalog.getChampionsByKeys.mockResolvedValue(new Map());
    catalog.getItemPictures.mockResolvedValue(
      new Map([
        [
          1001,
          {
            id: 1001,
            name: 'Boots',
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
    catalog.getRunePictures.mockResolvedValue(
      new Map([8100, 8112, 8300, 8304].map((id) => [id, picture(id)])),
    );
    handler = new GetMatchHandler(
      new MatchGetter(new RiotAccountGetter(accounts), players),
      new MatchViewBuilder(new CatalogGetter(catalog)),
    );
  });

  it('shows everyone, marks the user and never answers a puuid', async () => {
    const match = await getMatch();

    expect(match.participants.map(({ number, isYou, riotId }) => [number, isYou, riotId])).toEqual([
      [
        1,
        true,
        {
          gameName: 'Faker',
          tagLine: 'KR1',
        },
      ],
      [
        2,
        false,
        {
          gameName: 'Rival',
          tagLine: 'EUW',
        },
      ],
      [3, false, null],
    ]);
    expect(match.participants[0]?.items).toEqual([
      {
        id: 1001,
        name: 'Boots',
        imageUrl: 'b',
      },
    ]);
    expect(JSON.stringify(match)).not.toContain('puuid');
  });

  it('names the runes, and shows each team with its bans', async () => {
    players.getFinishedMatch.mockResolvedValue(
      getAFinishedMatch({
        participants: [
          getAParticipant({
            runes: {
              primary: {
                style: 8100,
                selections: [8112],
              },
              secondary: {
                style: 8300,
                selections: [8304],
              },
            },
          }),
        ],
        teams: [getATeam(100, { banKeys: [999] })],
      }),
    );

    const match = await getMatch();

    expect(match.participants[0]?.runes).toEqual({
      primary: {
        style: picture(8100),
        selections: [picture(8112)],
      },
      secondary: {
        style: picture(8300),
        selections: [picture(8304)],
      },
    });
    expect(match.teams).toEqual([
      {
        team: 100,
        objectives: getATeam(100).objectives,
        bans: [null],
      },
    ]);
  });

  it.each([
    ['does not describe them', null],
    ['describes other teams, as in Arena', [getATeam(100), getATeam(300)]],
  ])('has no teams when Riot %s', async (_case, teams) => {
    players.getFinishedMatch.mockResolvedValue(getAFinishedMatch({ teams }));

    await expect(getMatch()).resolves.toMatchObject({ teams: null });
  });

  it.each([
    ['does not exist', null],
    ['is a custom game', getAFinishedMatch({ queueId: 0 })],
    [
      'was played by others',
      getAFinishedMatch({ participants: [getAParticipant({ puuid: 'puuid-2' })] }),
    ],
  ])('answers the same when the match %s', async (_case, match) => {
    players.getFinishedMatch.mockResolvedValue(match);

    await expect(getMatch()).rejects.toThrow(MatchNotFoundException);
  });

  it('does not ask Riot for an id that cannot be a match', async () => {
    await expect(getMatch('../other')).rejects.toThrow(MatchNotFoundException);

    expect(players.getFinishedMatch).not.toHaveBeenCalled();
  });

  it('does not ask Riot when nothing is linked', async () => {
    accounts.get.mockResolvedValue(null);

    await expect(getMatch()).rejects.toThrow(RiotAccountNotLinkedException);

    expect(players.getFinishedMatch).not.toHaveBeenCalled();
  });
});
