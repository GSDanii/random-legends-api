import { Comment } from '#community/domain/entity/comment.entity';
import type { CommentRepository } from '#community/domain/repository/comment.repository';
import type { PostRepository } from '#community/domain/repository/post.repository';
import type { CommandHandler } from '#shared/domain/bus/command.handler';
import { PostNotFoundException } from '#shared/domain/exception/community/post-not-found.exception';
import { isUuid } from '#shared/domain/lib/is-uuid';
import type { CreateCommentCommand } from './create-comment.command';

export class CreateCommentHandler implements CommandHandler<CreateCommentCommand, { id: string }> {
  constructor(
    private readonly comments: CommentRepository,
    private readonly posts: PostRepository,
  ) {}

  async handle({ postId, authorId, body }: CreateCommentCommand): Promise<{ id: string }> {
    if (!isUuid(postId)) throw new PostNotFoundException();
    const comment = Comment.create({ postId, authorId, body, now: new Date() });
    // Deleted after this check, the foreign key still refuses the comment, as a conflict.
    if (!(await this.posts.existsById(postId))) throw new PostNotFoundException();
    await this.comments.save(comment);
    return { id: comment.id };
  }
}
