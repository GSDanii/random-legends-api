import type { Comment } from '#community/domain/entity/comment.entity';
import type { CommentRepository } from '#community/domain/repository/comment.repository';
import { CommentNotFoundException } from '#shared/domain/exception/community/comment-not-found.exception';
import { isUuid } from '#shared/domain/lib/is-uuid';

export class CommentGetter {
  constructor(private readonly comments: CommentRepository) {}

  async get(id: string): Promise<Comment> {
    const comment = isUuid(id) ? await this.comments.get(id) : null;
    if (!comment) throw new CommentNotFoundException();
    return comment;
  }
}
