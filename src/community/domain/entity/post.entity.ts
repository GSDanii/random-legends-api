import { randomUUID } from 'node:crypto';
import type { Actor } from '#community/domain/value-object/actor.value-object';
import type {
  PostBuild,
  PostContent,
} from '#community/domain/value-object/post-content.value-object';
import { NotPostAuthorException } from '#shared/domain/exception/community/not-post-author.exception';

export type PostProps = Pick<
  Post,
  'id' | 'authorId' | 'title' | 'body' | 'build' | 'createdAt' | 'updatedAt'
>;

export class Post {
  private constructor(
    readonly id: string,
    readonly authorId: string,
    private _title: string,
    private _body: string,
    private _build: PostBuild | null,
    readonly createdAt: Date,
    private _updatedAt: Date,
  ) {}

  static create(input: { authorId: string; content: PostContent; now: Date }): Post {
    const { title, body, build } = input.content;
    return new Post(randomUUID(), input.authorId, title, body, build, input.now, input.now);
  }

  static rehydrate(props: PostProps): Post {
    return new Post(
      props.id,
      props.authorId,
      props.title,
      props.body,
      props.build,
      props.createdAt,
      props.updatedAt,
    );
  }

  get title(): string {
    return this._title;
  }

  get body(): string {
    return this._body;
  }

  get build(): PostBuild | null {
    return this._build;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  /** Replaces the whole content. Only the author can. */
  edit(actor: Actor, content: PostContent, now: Date): void {
    if (!this.isAuthor(actor)) throw new NotPostAuthorException();
    this._title = content.title;
    this._body = content.body;
    this._build = content.build;
    this._updatedAt = now;
  }

  /** The author can delete the post, and so can an administrator, to moderate. */
  authorizeDeletion(actor: Actor): void {
    if (!this.isAuthor(actor) && actor.role !== 'ADMIN') throw new NotPostAuthorException();
  }

  private isAuthor(actor: Actor): boolean {
    return actor.userId === this.authorId;
  }
}
