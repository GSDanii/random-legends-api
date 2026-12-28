import { boundedText } from './bounded-text';
import {
  InvalidBuildError,
  InvalidPostBodyError,
  InvalidPostTitleError,
  UnknownChampionError,
  UnknownItemError,
} from './errors';
import { isChampionKey, isItemKey } from './identifiers';

const MAX_ITEMS = 6;

export interface PostBuild {
  readonly championId: string;
  /** In the order the author chose. */
  readonly itemIds: readonly number[];
}

export interface PostContentInput {
  readonly title: string;
  readonly body: string;
  readonly build?: PostBuild | null | undefined;
}

/** Everything the author writes. Whether the champion and the items exist is for storage to say. */
export class PostContent {
  private constructor(
    readonly title: string,
    readonly body: string,
    readonly build: PostBuild | null,
  ) {}

  static create(input: PostContentInput): PostContent {
    const title = boundedText(input.title, 3, 120);
    if (title === undefined) throw new InvalidPostTitleError();
    const body = boundedText(input.body, 1, 3000);
    if (body === undefined) throw new InvalidPostBodyError();

    const { build } = input;
    if (!build) return new PostContent(title, body, null);
    const { championId, itemIds } = build;
    const distinct = new Set(itemIds).size === itemIds.length;
    if (itemIds.length < 1 || itemIds.length > MAX_ITEMS || !distinct)
      throw new InvalidBuildError();
    if (!isChampionKey(championId)) throw new UnknownChampionError();
    if (!itemIds.every(isItemKey)) throw new UnknownItemError();
    return new PostContent(title, body, { championId, itemIds: [...itemIds] });
  }
}
