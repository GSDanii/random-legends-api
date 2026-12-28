import { InvalidBuildException } from '#shared/domain/exception/community/invalid-build.exception';
import { InvalidPostBodyException } from '#shared/domain/exception/community/invalid-post-body.exception';
import { InvalidPostTitleException } from '#shared/domain/exception/community/invalid-post-title.exception';
import { UnknownChampionException } from '#shared/domain/exception/community/unknown-champion.exception';
import { UnknownItemException } from '#shared/domain/exception/community/unknown-item.exception';
import { parseBoundedText } from '#shared/domain/lib/parse-bounded-text';

const MAX_ITEMS = 6;

export interface PostBuild {
  readonly championId: string;
  readonly itemIds: readonly number[];
}

export interface PostContentInput {
  readonly title: string;
  readonly body: string;
  readonly build?: PostBuild | null | undefined;
}

export const isChampionId = (value: string): boolean => /^[A-Za-z0-9]+$/.test(value);

const isItemId = (value: number): boolean =>
  Number.isInteger(value) && value > 0 && value <= 2_147_483_647;

export class PostContent {
  private constructor(
    readonly title: string,
    readonly body: string,
    readonly build: PostBuild | null,
  ) {}

  static create(input: PostContentInput): PostContent {
    const title = parseBoundedText(input.title, 3, 120);
    if (title === undefined) throw new InvalidPostTitleException();
    const body = parseBoundedText(input.body, 1, 3000);
    if (body === undefined) throw new InvalidPostBodyException();

    const { build } = input;
    if (!build) return new PostContent(title, body, null);
    const { championId, itemIds } = build;
    const distinct = new Set(itemIds).size === itemIds.length;
    if (itemIds.length < 1 || itemIds.length > MAX_ITEMS || !distinct)
      throw new InvalidBuildException();
    if (!isChampionId(championId)) throw new UnknownChampionException();
    if (!itemIds.every(isItemId)) throw new UnknownItemException();
    return new PostContent(title, body, { championId, itemIds: [...itemIds] });
  }
}
