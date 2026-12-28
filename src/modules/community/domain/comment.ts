import { randomUUID } from 'node:crypto';
import type { Actor } from './actor';
import { boundedText } from './bounded-text';
import { InvalidCommentBodyError, NotCommentAuthorError } from './errors';

export interface CommentState {
  readonly id: string;
  readonly postId: string;
  readonly authorId: string;
  readonly body: string;
  readonly createdAt: Date;
}

export class Comment {
  private constructor(private readonly state: CommentState) {}

  static create(input: { postId: string; authorId: string; body: string; now: Date }): Comment {
    const body = boundedText(input.body, 1, 1000);
    if (body === undefined) throw new InvalidCommentBodyError();
    return new Comment({
      id: randomUUID(),
      postId: input.postId,
      authorId: input.authorId,
      body,
      createdAt: input.now,
    });
  }

  static rehydrate(state: CommentState): Comment {
    return new Comment(state);
  }

  get id(): string {
    return this.state.id;
  }

  /**
   * The author can delete the comment, and so can an administrator. Writing the post it is on
   * gives no right over it.
   */
  authorizeDeletion(actor: Actor): void {
    if (actor.userId !== this.state.authorId && actor.role !== 'ADMIN') {
      throw new NotCommentAuthorError();
    }
  }

  toState(): CommentState {
    return { ...this.state };
  }
}
