import type { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import type { PostRecord } from '#community/domain/repository/post.repository';
import { getOrFail } from '#shared/domain/lib/get-or-fail';
import type { UserGetter } from '#user/domain/service/user-getter.service';

interface BuildPiece<TId> {
  readonly id: TId;
  readonly name: string;
  readonly imageUrl: string;
}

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
export class PostViewBuilder {
  constructor(
    private readonly users: UserGetter,
    private readonly catalog: CatalogGetter,
  ) {}

  async build(records: readonly PostRecord[]): Promise<PostView[]> {
    const toView = await this.viewsOf(records);
    return records.map(toView);
  }

  async buildOne(record: PostRecord): Promise<PostView> {
    const toView = await this.viewsOf([record]);
    return toView(record);
  }

  private async viewsOf(records: readonly PostRecord[]) {
    const builds = records.flatMap(({ build }) => (build ? [build] : []));
    const [usernames, described] = await Promise.all([
      this.users.getUsernames([...new Set(records.map(({ authorId }) => authorId))]),
      this.catalog.describe(
        [...new Set(builds.map(({ championId }) => championId))],
        [...new Set(builds.flatMap(({ itemIds }) => itemIds))],
      ),
    ]);

    return ({ authorId, build, id, title, body, ...rest }: PostRecord): PostView => ({
      id,
      author: { id: authorId, username: getOrFail(usernames, authorId) },
      title,
      body,
      build: build && {
        champion: getOrFail(described.champions, build.championId),
        items: build.itemIds.map((itemId) => getOrFail(described.items, itemId)),
      },
      commentCount: rest.commentCount,
      createdAt: rest.createdAt,
      updatedAt: rest.updatedAt,
    });
  }
}
