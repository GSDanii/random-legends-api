import { randomUUID } from 'node:crypto';
import type { Actor } from './actor';
import { NotPostAuthorError } from './errors';
import type { PostBuild, PostContent } from './post-content';

export interface PostState {
  readonly id: string;
  readonly authorId: string;
  readonly title: string;
  readonly body: string;
  readonly build: PostBuild | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export class Post {
  private constructor(private state: PostState) {}

  static create(input: { authorId: string; content: PostContent; now: Date }): Post {
    const { title, body, build } = input.content;
    return new Post({
      id: randomUUID(),
      authorId: input.authorId,
      title,
      body,
      build,
      createdAt: input.now,
      updatedAt: input.now,
    });
  }

  static rehydrate(state: PostState): Post {
    return new Post(state);
  }

  get id(): string {
    return this.state.id;
  }

  /** Replaces the whole content. Only the author can. */
  edit(actor: Actor, content: PostContent, now: Date): void {
    if (!this.isAuthor(actor)) throw new NotPostAuthorError();
    const { title, body, build } = content;
    this.state = { ...this.state, title, body, build, updatedAt: now };
  }

  /** The author can delete the post, and so can an administrator, to moderate. */
  authorizeDeletion(actor: Actor): void {
    if (!this.isAuthor(actor) && actor.role !== 'ADMIN') throw new NotPostAuthorError();
  }

  toState(): PostState {
    return { ...this.state };
  }

  private isAuthor(actor: Actor): boolean {
    return actor.userId === this.state.authorId;
  }
}
