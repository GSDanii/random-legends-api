import type { AuthorDirectory } from '#/modules/community/application/ports/author-directory';
import type { BuildCatalog, BuildPiece } from '#/modules/community/application/ports/build-catalog';
import type { PostRecord } from '#/modules/community/application/ports/post.finder';
import { found } from './found';

export interface PostView {
  readonly id: string;
  readonly author: { readonly id: string; readonly username: string };
  readonly title: string;
  readonly body: string;
  readonly build: {
    readonly champion: BuildPiece<string>;
    readonly items: BuildPiece<number>[];
  } | null;
  readonly commentCount: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

/** Adds the data of other contexts, asked for once for all the posts. */
export async function toPostViews(
  records: readonly PostRecord[],
  authors: AuthorDirectory,
  catalog: BuildCatalog,
): Promise<PostView[]> {
  const builds = records.flatMap(({ build }) => (build ? [build] : []));
  const [usernames, described] = await Promise.all([
    authors.usernames([...new Set(records.map(({ authorId }) => authorId))]),
    catalog.describe(
      [...new Set(builds.map(({ championId }) => championId))],
      [...new Set(builds.flatMap(({ itemIds }) => itemIds))],
    ),
  ]);

  return records.map(({ authorId, build, id, title, body, commentCount, ...dates }) => ({
    id,
    author: { id: authorId, username: found(usernames, authorId) },
    title,
    body,
    build: build && {
      champion: found(described.champions, build.championId),
      items: build.itemIds.map((itemId) => found(described.items, itemId)),
    },
    commentCount,
    createdAt: dates.createdAt,
    updatedAt: dates.updatedAt,
  }));
}
