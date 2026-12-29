import { ChampionSkin } from '#champion/domain/entity/champion-skin.entity';
import { Champion } from '#champion/domain/entity/champion.entity';
import type { PublishedItem } from '#champion/domain/entity/item.entity';
import type { CatalogEntries } from '#champion/domain/repository/catalog.repository';
import { Comment } from '#community/domain/entity/comment.entity';
import type { PostRecord } from '#community/domain/repository/post.repository';
import type { Actor } from '#community/domain/value-object/actor.value-object';
import {
  FinishedMatch,
  type FinishedMatchProps,
  type MatchParticipant,
  type MatchTeam,
} from '#player/domain/value-object/finished-match.value-object';
import { RiotAccount } from '#player/domain/entity/riot-account.entity';
import { RiotPlatform } from '#player/domain/enum/riot-platform.enum';
import { Session } from '#user/domain/entity/session.entity';
import { User } from '#user/domain/entity/user.entity';
import { Email } from '#user/domain/value-object/email.value-object';
import { Username } from '#user/domain/value-object/username.value-object';

export const POST_ID = '7b6f4f0e-9a55-4c3e-8a57-2f6f3a1d9c10';
export const COMMENT_ID = '0d9a2c43-52a1-4d6e-9d3e-6a0b8f1c7e21';

export const author: Actor = {
  id: 'author-id',
  role: 'USER',
};
export const stranger: Actor = {
  id: 'stranger-id',
  role: 'USER',
};
export const admin: Actor = {
  id: 'admin-id',
  role: 'ADMIN',
};
export const commenter: Actor = {
  id: 'commenter-id',
  role: 'USER',
};

export const credentials = {
  email: 'ahri@example.com',
  password: 'correct-horse-battery',
};

export function getAUser(): User {
  const user = User.create({
    email: Email.create(credentials.email),
    username: Username.create('Ahri'),
    passwordHash: `hashed:${credentials.password}`,
    now: new Date(),
  });
  return Object.assign(user, { id: 'user-1' });
}

export const getASession = (): Session => Session.create('user-1', new Date());

export const getAPost = (overrides: Partial<PostRecord> = {}): PostRecord => ({
  id: POST_ID,
  authorId: author.id,
  title: 'Old title',
  body: 'Old body',
  build: null,
  commentCount: 0,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  ...overrides,
});

export function getAComment(id = COMMENT_ID): Comment {
  const comment = Comment.create({
    postId: POST_ID,
    authorId: commenter.id,
    body: 'Nice',
    now: new Date('2026-01-01T00:00:00.000Z'),
  });
  return Object.assign(comment, { id });
}

export function getCatalogEntries(championIds: string[], itemIds: number[]): CatalogEntries {
  const entry = <T extends string | number>(id: T) =>
    [
      id,
      {
        id,
        name: `Name ${id}`,
        imageUrl: `http://images/${id}`,
      },
    ] as const;
  return {
    champions: new Map(championIds.map(entry)),
    items: new Map(itemIds.map(entry)),
  };
}

export const getAChampion = (): Champion =>
  Champion.create({
    id: 'Ahri',
    riotKey: 103,
    name: 'Ahri',
    title: 'the Nine-Tailed Fox',
    lore: 'Lore',
    resource: 'Mana',
    difficulty: 5,
    tags: ['Mage'],
    allyTips: [],
    enemyTips: [],
    stats: { hp: 590 },
    skins: [ChampionSkin.create('Ahri', 0, 'default')],
  });

export function getAPublishedItem(
  id: number,
  overrides: Partial<PublishedItem> = {},
): PublishedItem {
  return {
    id,
    name: `Item ${id}`,
    gold: 3000,
    tags: [],
    buildsFrom: [],
    buildsInto: [],
    onSummonersRift: true,
    purchasable: true,
    inStore: true,
    consumable: false,
    restricted: false,
    ...overrides,
  };
}

export const getMinimumItems = (): PublishedItem[] => [
  getAPublishedItem(3006, {
    gold: 1100,
    tags: ['Boots'],
    buildsFrom: [1001],
  }),
  ...[3031, 3032, 3033, 3034, 3035].map((id) => getAPublishedItem(id)),
];

export const getARiotAccount = (): RiotAccount =>
  RiotAccount.create({
    userId: 'user-1',
    puuid: 'puuid-1',
    gameName: 'Faker',
    tagLine: 'KR1',
    platform: RiotPlatform.Euw1,
    now: new Date('2026-01-01T00:00:00.000Z'),
  });

export const getAParticipant = (overrides: Partial<MatchParticipant> = {}): MatchParticipant => ({
  number: 1,
  puuid: 'puuid-1',
  team: 100,
  riotId: {
    gameName: 'Faker',
    tagLine: 'KR1',
  },
  championKey: 103,
  position: 'MIDDLE',
  win: true,
  remake: false,
  kills: 1,
  deaths: 2,
  assists: 3,
  minions: 150,
  damage: 20_000,
  gold: 12_000,
  itemIds: [1001],
  spellIds: [4],
  runes: null,
  level: 18,
  largestMultiKill: 1,
  visionScore: 20,
  wardsPlaced: 8,
  wardsKilled: 2,
  controlWards: 1,
  damageTaken: 15_000,
  ...overrides,
});

export const getATeam = (team: number, overrides: Partial<MatchTeam> = {}): MatchTeam => ({
  team,
  objectives: {
    towers: 9,
    dragons: 3,
    barons: 1,
    heralds: 1,
    voidgrubs: 3,
    atakhan: null,
  },
  banKeys: [],
  ...overrides,
});

export const getAFinishedMatch = (overrides: Partial<FinishedMatchProps> = {}): FinishedMatch =>
  FinishedMatch.create({
    id: 'EUW1_1',
    queueId: 420,
    durationSeconds: 1800,
    startedAt: new Date('2026-01-01T00:00:00.000Z'),
    participants: [
      getAParticipant(),
      getAParticipant({
        number: 2,
        puuid: 'puuid-2',
        team: 200,
        riotId: {
          gameName: 'Rival',
          tagLine: 'EUW',
        },
        win: false,
      }),
      getAParticipant({
        number: 3,
        puuid: 'puuid-3',
        riotId: null,
      }),
    ],
    teams: [getATeam(100), getATeam(200)],
    ...overrides,
  });
