import type { Clock } from '#/building-blocks/application/clock';
import type { UnitOfWork } from '#/building-blocks/application/unit-of-work';
import type { AuthorDirectory } from '#/modules/community/application/ports/author-directory';
import type { BuildCatalog } from '#/modules/community/application/ports/build-catalog';
import type {
  CommentFinder,
  CommentListFilter,
} from '#/modules/community/application/ports/comment.finder';
import type { CommentRepository } from '#/modules/community/application/ports/comment.repository';
import type {
  PostFinder,
  PostListFilter,
  PostRecord,
} from '#/modules/community/application/ports/post.finder';
import type { PostRepository } from '#/modules/community/application/ports/post.repository';
import type { Actor } from '#/modules/community/domain/actor';
import { Comment, type CommentState } from '#/modules/community/domain/comment';
import {
  PostNotFoundError,
  UnknownChampionError,
  UnknownItemError,
} from '#/modules/community/domain/errors';
import { Post, type PostState } from '#/modules/community/domain/post';
import type { PostContentInput } from '#/modules/community/domain/post-content';

export const author: Actor = { userId: 'author-id', role: 'USER' };
export const stranger: Actor = { userId: 'stranger-id', role: 'USER' };
export const admin: Actor = { userId: 'admin-id', role: 'ADMIN' };

export const content: PostContentInput = { title: 'Mid lane', body: 'Farm and roam.' };

export const POST_ID = '7b6f4f0e-9a55-4c3e-8a57-2f6f3a1d9c10';

export const storedPost = (overrides: Partial<PostState> = {}): PostState => ({
  id: POST_ID,
  authorId: author.userId,
  title: 'Old title',
  body: 'Old body',
  build: null,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  ...overrides,
});

export class FakeClock implements Clock {
  now(): Date {
    return new Date('2026-02-01T00:00:00.000Z');
  }
}

/** Knows one champion and items 1 to 9. */
export class InMemoryPosts implements PostRepository {
  posts = new Map<string, PostState>();

  add(post: Post): Promise<void> {
    return this.store(post);
  }

  lock(id: string): Promise<Post | undefined> {
    const state = this.posts.get(id);
    return Promise.resolve(state && Post.rehydrate(state));
  }

  save(post: Post): Promise<void> {
    return this.store(post);
  }

  remove(id: string): Promise<void> {
    this.posts.delete(id);
    return Promise.resolve();
  }

  private store(post: Post): Promise<void> {
    const state = post.toState();
    // Written before the check, as the real insert of a post precedes that of its items.
    this.posts.set(state.id, state);
    if (state.build && state.build.championId !== 'Ahri') {
      return Promise.reject(new UnknownChampionError());
    }
    if (state.build?.itemIds.some((id) => id > 9)) return Promise.reject(new UnknownItemError());
    return Promise.resolve();
  }
}

/** Discards the writes of work that throws, as the real transaction does. */
export class InMemoryUnitOfWork implements UnitOfWork {
  constructor(private readonly repository: InMemoryPosts) {}

  async run<T>(work: () => Promise<T>): Promise<T> {
    const before = new Map(this.repository.posts);
    try {
      return await work();
    } catch (error) {
      this.repository.posts = before;
      throw error;
    }
  }
}

/** For writes that have nothing to roll back. */
export const inline: UnitOfWork = { run: (work) => work() };

export class FakePostFinder implements PostFinder {
  records: PostRecord[] = [];
  readonly filters: PostListFilter[] = [];

  list(filter: PostListFilter): Promise<PostRecord[]> {
    this.filters.push(filter);
    return Promise.resolve(this.records.slice(0, filter.limit));
  }

  findById(id: string): Promise<PostRecord | undefined> {
    return Promise.resolve(this.records.find((record) => record.id === id));
  }
}

export class FakeAuthors implements AuthorDirectory {
  readonly asked: (readonly string[])[] = [];

  usernames(ids: readonly string[]) {
    this.asked.push(ids);
    return Promise.resolve(new Map(ids.filter((id) => id !== 'gone').map((id) => [id, 'alice'])));
  }
}

export class FakeCatalog implements BuildCatalog {
  readonly asked: [readonly string[], readonly number[]][] = [];

  describe(championIds: readonly string[], itemIds: readonly number[]) {
    this.asked.push([championIds, itemIds]);
    const piece = <T extends string | number>(id: T) =>
      [id, { id, name: `Name ${id}`, imageUrl: `http://images/${id}` }] as const;
    return Promise.resolve({
      champions: new Map(championIds.map(piece)),
      items: new Map(itemIds.map(piece)),
    });
  }
}

export const commenter: Actor = { userId: 'commenter-id', role: 'USER' };

export const COMMENT_ID = '0d9a2c43-52a1-4d6e-9d3e-6a0b8f1c7e21';

export const storedComment = (overrides: Partial<CommentState> = {}): CommentState => ({
  id: COMMENT_ID,
  postId: POST_ID,
  authorId: commenter.userId,
  body: 'Nice',
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  ...overrides,
});

/** Only the post of POST_ID exists. */
export class InMemoryComments implements CommentRepository {
  readonly comments = new Map<string, CommentState>();

  add(comment: Comment): Promise<void> {
    const state = comment.toState();
    if (state.postId !== POST_ID) return Promise.reject(new PostNotFoundError());
    this.comments.set(state.id, state);
    return Promise.resolve();
  }

  lock(id: string): Promise<Comment | undefined> {
    const state = this.comments.get(id);
    return Promise.resolve(state && Comment.rehydrate(state));
  }

  remove(id: string): Promise<void> {
    this.comments.delete(id);
    return Promise.resolve();
  }
}

/** Only the post of POST_ID exists. */
export class FakeCommentFinder implements CommentFinder {
  rows: CommentState[] = [];
  readonly filters: CommentListFilter[] = [];

  postExists(postId: string): Promise<boolean> {
    return Promise.resolve(postId === POST_ID);
  }

  list(filter: CommentListFilter): Promise<CommentState[]> {
    this.filters.push(filter);
    return Promise.resolve(this.rows.slice(0, filter.limit));
  }
}
