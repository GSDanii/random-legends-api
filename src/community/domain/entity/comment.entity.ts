import { randomUUID } from 'node:crypto';
import type { Actor } from '#community/domain/value-object/actor.value-object';
import { InvalidCommentBodyException } from '#shared/domain/exception/community/invalid-comment-body.exception';
import { NotCommentAuthorException } from '#shared/domain/exception/community/not-comment-author.exception';
import { boundedText } from '#shared/domain/lib/bounded-text';

export class Comment {
  private constructor(
    readonly id: string,
    readonly postId: string,
    readonly authorId: string,
    readonly body: string,
    readonly createdAt: Date,
  ) {}

  static create(input: { postId: string; authorId: string; body: string; now: Date }): Comment {
    const body = boundedText(input.body, 1, 1000);
    if (body === undefined) throw new InvalidCommentBodyException();
    return new Comment(randomUUID(), input.postId, input.authorId, body, input.now);
  }

  /**
   * The author can delete the comment, and so can an administrator. Writing the post it is on
   * gives no right over it.
   */
  authorizeDeletion(actor: Actor): void {
    if (actor.userId !== this.authorId && actor.role !== 'ADMIN') {
      throw new NotCommentAuthorException();
    }
  }
}
